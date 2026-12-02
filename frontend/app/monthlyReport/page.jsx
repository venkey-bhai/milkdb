"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import Link from "next/link";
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

export default function MonthlyReport() {
  const [month, setMonth] = useState("");
  const [year, setYear] = useState("");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [report, setReport] = useState([]);
  const companySettings = useAppSettings();

  const fetchSalesData = useCallback(async () => {
    const token =
      typeof window !== "undefined" ? localStorage.getItem("token") : null;
    const res = await fetch(`${API_BASE}/sales/bills`, {
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    });
    const result = await res.json();
    if (!res.ok) {
      throw new Error(result?.detail || "Failed to load sales report");
    }
    const list = Array.isArray(result) ? result : result?.data || [];
    return [...list].sort((a, b) => {
      const dateCompare = String(b.bill_date || "").localeCompare(
        String(a.bill_date || "")
      );
      if (dateCompare !== 0) return dateCompare;
      return Number(b.id || 0) - Number(a.id || 0);
    });
  }, []);

  const loadSales = useCallback(async () => {
    setError("");
    try {
      setReport(await fetchSalesData());
    } catch (err) {
      setError(err.message || "Failed to load sales report");
    } finally {
      setLoading(false);
    }
  }, [fetchSalesData]);

  useEffect(() => {
    let active = true;
    fetchSalesData()
      .then((sorted) => {
        if (active) setReport(sorted);
      })
      .catch((err) => {
        if (active) setError(err.message || "Failed to load sales report");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [fetchSalesData]);

  const handleRefresh = () => {
    setLoading(true);
    loadSales();
  };

  const handleResetFilters = () => {
    setMonth("");
    setYear("");
    setSearch("");
  };

  const filteredReport = useMemo(() => {
    if (!Array.isArray(report)) return [];
    const query = search.trim().toLowerCase();

    return report.filter((row) => {
      const { year: rowYear, month: rowMonth } = getDateParts(row.bill_date);

      if (month && rowMonth !== Number(month)) return false;
      if (year && rowYear !== Number(year)) return false;

      if (query) {
        const nameMatch = String(row.customer_name || "")
          .toLowerCase()
          .includes(query);
        const idMatch = String(row.id ?? row.bill_id ?? "")
          .toLowerCase()
          .includes(query);
        if (!nameMatch && !idMatch) return false;
      }

      return true;
    });
  }, [report, month, year, search]);

  const grandAmount = useMemo(
    () =>
      filteredReport.reduce(
        (sum, row) => sum + Number(row.total_amount || 0),
        0
      ),
    [filteredReport]
  );

  const periodLabel = useMemo(() => getPeriodLabel(month, year), [month, year]);

  return (
    <div className="min-h-screen bg-slate-50/70 text-slate-800 flex flex-col md:flex-row w-full">
      <Sidebar />

      <div className="flex-1 p-4 sm:p-6 lg:p-8 w-full min-w-0">
        <div className="mx-auto max-w-7xl space-y-6">
          <ReportPageHeader
            title="Monthly Sales Report"
            subtitle="Complete selling records with month-wise and customer filters"
            loading={loading}
            onRefresh={handleRefresh}
            onPrint={() => window.print()}
          />

          <ReportSummaryCards
            cards={[
              { label: "Total Bills", value: filteredReport.length },
              {
                label: "Selected Period",
                value: periodLabel,
                valueClass: "text-blue-600",
              },
              {
                label: "Total Sales Amount",
                value: formatCurrency(grandAmount),
                valueClass: "text-emerald-600",
              },
            ]}
          />

          <ReportFilterBar
            idPrefix="sales"
            month={month}
            onMonthChange={setMonth}
            year={year}
            onYearChange={setYear}
            search={search}
            onSearchChange={setSearch}
            searchLabel="Customer / Bill No"
            searchPlaceholder="Search customer or bill #..."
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
              title={`Sales Report — ${periodLabel}`}
            />

            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 print:hidden">
              <h2 className="text-base sm:text-lg font-semibold text-slate-900">
                Sales Details ({periodLabel})
              </h2>
              <span className="text-xs font-medium text-slate-500">
                Showing {filteredReport.length} record
                {filteredReport.length === 1 ? "" : "s"}
              </span>
            </div>

            {loading ? (
              <ReportLoadingState message="Loading sales records..." />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-sm">
                  <thead>
                    <tr className="bg-slate-50 text-slate-600 border-b border-slate-200">
                      <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider">#</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider">Bill No</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider">Customer</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider">Date</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider">Session</th>
                      <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider">Amount</th>
                      <th className="px-4 py-3 text-center text-xs font-semibold uppercase tracking-wider print:hidden">Action</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredReport.length > 0 ? (
                      filteredReport.map((item, index) => {
                        const billId = item.id ?? item.bill_id;
                        return (
                          <tr
                            key={billId ?? index}
                            className="border-t border-slate-100 even:bg-slate-50/50 hover:bg-slate-100/70 transition-colors"
                          >
                            <td className="px-4 py-3 text-slate-500">{index + 1}</td>
                            <td className="px-4 py-3 font-medium text-slate-700">#{billId}</td>
                            <td className="px-4 py-3 font-medium text-slate-900">{item.customer_name}</td>
                            <td className="px-4 py-3 text-slate-700">{item.bill_date}</td>
                            <td className="px-4 py-3">
                              <SessionBadge session={item.session} />
                            </td>
                            <td className="px-4 py-3 text-right font-semibold text-emerald-700">
                              {formatCurrency(item.total_amount)}
                            </td>
                            <td className="px-4 py-3 text-center print:hidden">
                              <Link
                                href={`/bill?id=${billId}&session=${encodeURIComponent(
                                  item.session || ""
                                )}`}
                                className="inline-flex items-center justify-center rounded-md bg-blue-600 px-2.5 py-1 text-xs font-medium text-white shadow-xs transition hover:bg-blue-700"
                              >
                                View
                              </Link>
                            </td>
                          </tr>
                        );
                      })
                    ) : (
                      <tr>
                        <td colSpan="7" className="px-6 py-10 text-center text-slate-500">
                          No sales records found
                        </td>
                      </tr>
                    )}
                  </tbody>

                  <tfoot>
                    <tr className="bg-emerald-50/80 border-t border-emerald-200 font-bold text-slate-800">
                      <td colSpan="5" className="px-4 py-3.5 text-right">Grand Total</td>
                      <td className="px-4 py-3.5 text-right text-emerald-700">
                        {formatCurrency(grandAmount)}
                      </td>
                      <td className="print:hidden"></td>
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
