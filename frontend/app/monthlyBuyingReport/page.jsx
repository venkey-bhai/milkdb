"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import {
  Sidebar,
  ReportPageHeader,
  ReportSummaryCards,
  ReportFilterBar,
  PrintableCompanyHeader,
  SessionBadge,
  ReportLoadingState,
  getDateParts,
  getPeriodLabel,
  formatCurrency,
} from "../../components/AppComponents";
import { useAppSettings } from "../../utils/settings";

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL || "https://milkdb.onrender.com";

export default function MonthlyBuyingReport() {
  const [month, setMonth] = useState("");
  const [year, setYear] = useState("");
  const [search, setSearch] = useState("");
  const [viewMode, setViewMode] = useState("detailed");
  const [report, setReport] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const companySettings = useAppSettings();

  const fetchBuyingData = useCallback(async () => {
    const token =
      typeof window !== "undefined" ? localStorage.getItem("token") : null;
    const res = await fetch(`${API_BASE}/reports`, {
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    });
    const result = await res.json();
    if (!res.ok) {
      throw new Error(result?.detail || "Failed to load buying records");
    }
    const list = Array.isArray(result) ? result : result?.data || [];
    return [...list].sort((a, b) => {
      const dateCompare = String(b.date || "").localeCompare(
        String(a.date || "")
      );
      if (dateCompare !== 0) return dateCompare;
      return Number(b.id || 0) - Number(a.id || 0);
    });
  }, []);

  const loadBuyingEntries = useCallback(async () => {
    setError("");
    try {
      setReport(await fetchBuyingData());
    } catch (err) {
      setError(err.message || "Failed to load buying records");
    } finally {
      setLoading(false);
    }
  }, [fetchBuyingData]);

  useEffect(() => {
    let active = true;
    fetchBuyingData()
      .then((sorted) => {
        if (active) setReport(sorted);
      })
      .catch((err) => {
        if (active) setError(err.message || "Failed to load buying records");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [fetchBuyingData]);

  const handleRefresh = () => {
    setLoading(true);
    loadBuyingEntries();
  };

  const handleResetFilters = () => {
    setMonth("");
    setYear("");
    setSearch("");
  };

  const filteredEntries = useMemo(() => {
    if (!Array.isArray(report)) return [];
    const query = search.trim().toLowerCase();

    return report.filter((row) => {
      const { year: rowYear, month: rowMonth } = getDateParts(row.date);

      if (month && rowMonth !== Number(month)) return false;
      if (year && rowYear !== Number(year)) return false;

      if (query) {
        const nameMatch = String(row.customer_name || "")
          .toLowerCase()
          .includes(query);
        const noMatch = String(row.customer_no ?? "")
          .toLowerCase()
          .includes(query);
        if (!nameMatch && !noMatch) return false;
      }

      return true;
    });
  }, [report, month, year, search]);

  const customerSummary = useMemo(() => {
    const map = new Map();
    for (const row of filteredEntries) {
      const key = `${row.customer_no ?? ""}-${row.customer_name ?? ""}-${
        row.milk_type ?? ""
      }`;
      const existing = map.get(key) || {
        customer_no: row.customer_no,
        customer_name: row.customer_name,
        milk_type: row.milk_type,
        entries_count: 0,
        total_liters: 0,
        total_amount: 0,
      };
      existing.entries_count += 1;
      existing.total_liters += Number(row.total_liters || 0);
      existing.total_amount += Number(row.total_amount || 0);
      map.set(key, existing);
    }
    return Array.from(map.values()).sort((a, b) =>
      String(a.customer_no ?? "").localeCompare(
        String(b.customer_no ?? ""),
        undefined,
        { numeric: true }
      )
    );
  }, [filteredEntries]);

  const grandLiters = useMemo(
    () =>
      filteredEntries.reduce(
        (sum, row) => sum + Number(row.total_liters || 0),
        0
      ),
    [filteredEntries]
  );

  const grandAmount = useMemo(
    () =>
      filteredEntries.reduce(
        (sum, row) => sum + Number(row.total_amount || 0),
        0
      ),
    [filteredEntries]
  );

  const periodLabel = useMemo(() => getPeriodLabel(month, year), [month, year]);

  return (
    <div className="min-h-screen bg-slate-50/70 text-slate-800 flex flex-col md:flex-row w-full">
      <Sidebar />

      <div className="flex-1 p-4 sm:p-6 lg:p-8 w-full min-w-0">
        <div className="mx-auto max-w-7xl space-y-6">
          <ReportPageHeader
            title="Monthly Buying Report"
            subtitle="Complete milk procurement details with month-wise and customer filters"
            loading={loading}
            onRefresh={handleRefresh}
            onPrint={() => window.print()}
          />

          <ReportSummaryCards
            cards={[
              {
                label: `Total Entries (${periodLabel})`,
                value: filteredEntries.length,
              },
              {
                label: "Total Milk Bought",
                value: `${grandLiters.toFixed(2)} L`,
                valueClass: "text-blue-600",
              },
              {
                label: "Total Purchase Amount",
                value: formatCurrency(grandAmount),
                valueClass: "text-emerald-600",
              },
            ]}
          />

          <ReportFilterBar
            idPrefix="buying"
            month={month}
            onMonthChange={setMonth}
            year={year}
            onYearChange={setYear}
            search={search}
            onSearchChange={setSearch}
            searchLabel="Customer Name / No"
            searchPlaceholder="Search name or customer no..."
            loading={loading}
            onReset={handleResetFilters}
            onRefresh={handleRefresh}
          />

          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              {error}
            </div>
          )}

          <div
            id="invoice"
            className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden"
          >
            <PrintableCompanyHeader
              companySettings={companySettings}
              title={`Milk Buying Report — ${periodLabel}`}
            />

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-4 border-b border-slate-100 print:hidden">
              <h2 className="text-base sm:text-lg font-semibold text-slate-900">
                {viewMode === "detailed"
                  ? `All Buying Details (${periodLabel})`
                  : `Customer-Wise Summary (${periodLabel})`}
              </h2>

              <div className="inline-flex rounded-lg bg-slate-100 p-1 border border-slate-200 self-start sm:self-auto">
                <button
                  type="button"
                  onClick={() => setViewMode("detailed")}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition ${
                    viewMode === "detailed"
                      ? "bg-blue-600 text-white shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  All Details
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("summary")}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition ${
                    viewMode === "summary"
                      ? "bg-blue-600 text-white shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  Customer Totals
                </button>
              </div>
            </div>

            {loading ? (
              <ReportLoadingState message="Loading buying records..." />
            ) : viewMode === "detailed" ? (
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-sm">
                  <thead>
                    <tr className="bg-slate-50 text-slate-600 border-b border-slate-200">
                      <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider">#</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider">Date</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider">Customer No</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider">Customer Name</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider">Milk Type</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider">Session</th>
                      <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider">Rate</th>
                      <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider">Liters</th>
                      <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider">Total Amount</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredEntries.length > 0 ? (
                      filteredEntries.map((row, index) => (
                        <tr
                          key={row.id ?? `${row.customer_no}-${index}`}
                          className="border-t border-slate-100 even:bg-slate-50/50 hover:bg-slate-100/70 transition-colors"
                        >
                          <td className="px-4 py-3 text-slate-500">{index + 1}</td>
                          <td className="px-4 py-3 text-slate-700">{row.date}</td>
                          <td className="px-4 py-3 font-medium text-slate-700">{row.customer_no}</td>
                          <td className="px-4 py-3 font-medium text-slate-900">{row.customer_name}</td>
                          <td className="px-4 py-3 text-slate-700">{row.milk_type}</td>
                          <td className="px-4 py-3">
                            <SessionBadge session={row.session} />
                          </td>
                          <td className="px-4 py-3 text-right text-slate-700">
                            {formatCurrency(row.rate)}
                          </td>
                          <td className="px-4 py-3 text-right text-slate-700">
                            {Number(row.total_liters || 0).toFixed(2)}
                          </td>
                          <td className="px-4 py-3 text-right font-semibold text-emerald-700">
                            {formatCurrency(row.total_amount)}
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="9" className="px-6 py-10 text-center text-slate-500">
                          No buying records found
                        </td>
                      </tr>
                    )}
                  </tbody>

                  <tfoot>
                    <tr className="bg-emerald-50/80 border-t border-emerald-200 font-bold text-slate-800">
                      <td colSpan="7" className="px-4 py-3.5 text-right">Grand Total</td>
                      <td className="px-4 py-3.5 text-right text-slate-800">
                        {grandLiters.toFixed(2)} L
                      </td>
                      <td className="px-4 py-3.5 text-right text-emerald-700">
                        {formatCurrency(grandAmount)}
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-sm">
                  <thead>
                    <tr className="bg-slate-50 text-slate-600 border-b border-slate-200">
                      <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider">#</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider">Customer No</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider">Customer Name</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider">Milk Type</th>
                      <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider">Entries</th>
                      <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider">Total Liters</th>
                      <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider">Total Amount</th>
                    </tr>
                  </thead>

                  <tbody>
                    {customerSummary.length > 0 ? (
                      customerSummary.map((row, index) => (
                        <tr
                          key={`${row.customer_no}-${row.milk_type}-${index}`}
                          className="border-t border-slate-100 even:bg-slate-50/50 hover:bg-slate-100/70 transition-colors"
                        >
                          <td className="px-4 py-3 text-slate-500">{index + 1}</td>
                          <td className="px-4 py-3 font-medium text-slate-700">{row.customer_no}</td>
                          <td className="px-4 py-3 font-medium text-slate-900">{row.customer_name}</td>
                          <td className="px-4 py-3 text-slate-700">{row.milk_type}</td>
                          <td className="px-4 py-3 text-right text-slate-600">{row.entries_count}</td>
                          <td className="px-4 py-3 text-right text-slate-700">{row.total_liters.toFixed(2)}</td>
                          <td className="px-4 py-3 text-right font-semibold text-emerald-700">
                            {formatCurrency(row.total_amount)}
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="7" className="px-6 py-10 text-center text-slate-500">
                          No buying records found
                        </td>
                      </tr>
                    )}
                  </tbody>

                  <tfoot>
                    <tr className="bg-emerald-50/80 border-t border-emerald-200 font-bold text-slate-800">
                      <td colSpan="5" className="px-4 py-3.5 text-right">Grand Total</td>
                      <td className="px-4 py-3.5 text-right text-slate-800">
                        {grandLiters.toFixed(2)} L
                      </td>
                      <td className="px-4 py-3.5 text-right text-emerald-700">
                        {formatCurrency(grandAmount)}
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
