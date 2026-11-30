"use client";

import { useState, useMemo } from "react";

import { useRouter } from "next/navigation";
import Sidebar from "../../components/Navbar";

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL || "https://milkdb.onrender.com";

export default function MonthlyBuyingReport() {
  const [month, setMonth] = useState("");
  const [year, setYear] = useState(new Date().getFullYear());
  const [search, setSearch] = useState("");
  const [report, setReport] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // 🔹 Fetch Report (Replace with your API)
  const fetchReport = async () => {
  if (!month || !year) {
    setError("Please select month and year");
    return;
  }

  setError("");
  setLoading(true);

  try {
    const res = await fetch(
      `${API_BASE}/monthly-buying?customer_name=${search}&month=${month}&year=${year}`
    );

    const result = await res.json();

    setReport(result.data || []);
    setLoading(false);
  } catch (err) {
    setError("Failed to load report");
    setLoading(false);
  }
};

  // 🔹 Month Name
  const monthName =
    month && year
      ? new Date(Number(year), Number(month) - 1).toLocaleString("default", {
          month: "long",
        })
      : "";

  // 🔹 Search Filter
  const filteredReport = useMemo(() => {
    if (!Array.isArray(report)) return [];
    return report.filter((row) =>
      row.customer_name
        ?.toLowerCase()
        .includes(search.toLowerCase())
    );
  }, [report, search]);

  // 🔹 Grand Totals
  const grandLiters = filteredReport.reduce(
    (sum, row) => sum + Number(row.total_liters || 0),
    0
  );

  const grandAmount = filteredReport.reduce(
    (sum, row) => sum + Number(row.total_amount || 0),
    0
  );

  // 🔹 Currency Formatter
  const formatCurrency = (amount) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
    }).format(amount || 0);

  // 🔹 Print Function
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col md:flex-row w-full">
      <Sidebar />

      <div className="flex-1 p-4 sm:p-6 w-full min-w-0">
        <div className="mx-auto max-w-7xl space-y-6">
          {/* Header */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 md:gap-4">
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-800">
              Monthly Buying Report
            </h1>

            <button
              onClick={handlePrint}
              className="rounded-md bg-blue-600 px-2.5 py-1 text-xs font-medium text-white shadow-xs transition hover:bg-blue-700"
            >
              🖨 Print Report
            </button>
          </div>

          {/* Filters */}
          <div className="rounded-xl bg-white p-4 sm:p-6 shadow-md">
          
            <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
              {/* Month */}
              <select
                value={month}
                onChange={(e) => setMonth(e.target.value)}
                className="rounded-lg border p-3 focus:ring-2 focus:ring-blue-400"
              >
                <option value="">Select Month</option>
                {[...Array(12)].map((_, i) => (
                  <option key={i + 1} value={i + 1}>
                    {new Date(2025, i).toLocaleString("default", {
                      month: "long",
                    })}
                  </option>
                ))}
              </select>

              {/* Year */}
              <input
                type="number"
                value={year}
                onChange={(e) => setYear(e.target.value)}
                placeholder="Year"
                className="rounded-lg border p-3 focus:ring-2 focus:ring-blue-400"
              />

              {/* Search */}
              <input
                type="text"
                placeholder="Search by customer name..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="rounded-lg border p-3 focus:ring-2 focus:ring-blue-400"
              />

              {/* Button */}
              <button
                onClick={fetchReport}
                disabled={loading}
                className="rounded-md bg-blue-600 px-2.5 py-1 text-xs font-medium text-white shadow-xs transition hover:bg-blue-700 disabled:opacity-50"
              >
                {loading ? "Loading..." : "Get Report"}
              </button>
            </div>
          </div>

          {/* Error */}
          {error && (
            <div className="rounded-lg bg-red-100 p-4 text-red-700 shadow">
              {error}
            </div>
          )}

          {/* Report */}
          <div
            id="report-area"
            className="rounded-xl bg-white p-6 shadow-md"
          >
            <div className="mb-6 text-center">
              <h2 className="text-2xl font-bold text-slate-900">
                {monthName} {year} Buying Report
              </h2>
            </div>

            {loading ? (
              <div className="flex justify-center py-10">
                <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-500 border-t-transparent"></div>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <div id="invoice" className="bg-white p-6 shadow">
                <table className="w-full border-collapse text-sm">
                  <thead>
                    <tr className="bg-slate-50 text-slate-700">
                      <th className="border border-slate-100 px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider">#</th>
                      <th className="border border-slate-100 px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider">Customer No</th>
                      <th className="border border-slate-100 px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider">Customer Name</th>
                      <th className="border border-slate-100 px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider">Milk Type</th>
                      <th className="border border-slate-100 px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider">Total Liters</th>
                      <th className="border border-slate-100 px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider">Total Amount</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredReport.length > 0 ? (
                      filteredReport.map((row, index) => (
                        
                        <tr
                          key={row.customer_no}
                          className="border-t border-slate-100 even:bg-slate-50/60 hover:bg-slate-100/70 transition-colors"
                        >
                          <td className="border border-slate-100 px-4 py-3 text-slate-700">{index + 1}</td>
                          <td className="border border-slate-100 px-4 py-3 text-slate-700">{row.customer_no}</td>
                          <td className="border border-slate-100 px-4 py-3 text-slate-900">
                            {row.customer_name}
                          </td>
                          <td className="border border-slate-100 px-4 py-3 text-slate-700">{row.milk_type}</td>
                          <td className="border border-slate-100 px-4 py-3 text-right text-slate-700">
                            {row.total_liters}
                          </td>
                          <td className="border border-slate-100 px-4 py-3 text-right font-semibold text-emerald-700">
                            {formatCurrency(row.total_amount)}
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td
                          colSpan="6"
                          className="border border-slate-100 px-6 py-8 text-center text-slate-500"
                        >
                          No records found
                        </td>
                      </tr>
                    )}
                  </tbody>

                  <tfoot>
                    <tr className="bg-emerald-50 font-bold text-slate-800">
                      <td colSpan="4" className="border border-slate-100 px-4 py-3 text-right">
                        Grand Total
                      </td>
                      <td className="border border-slate-100 px-4 py-3 text-right text-slate-700">
                        {grandLiters}
                      </td>
                      <td className="border border-slate-100 px-4 py-3 text-right text-emerald-700">
                        {formatCurrency(grandAmount)}
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
    
  );
}