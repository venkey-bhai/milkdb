"use client";

import { useEffect, useState } from "react";
import { Sidebar } from "../../components/AppComponents";
import { useAppSettings } from "../../utils/settings";

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL || "https://milkdb.onrender.com";

export default function Reports() {
  const { delete_enabled: deleteEnabled } = useAppSettings();
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  // ================= FETCH REPORTS =================
  const fetchReports = async () => {
    try {
      setLoading(true);
      setError("");

      const token = localStorage.getItem("token");

      const response = await fetch(`${API_BASE}/reports`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.detail || "Failed to fetch reports");
      }

      const dataArray = Array.isArray(result) ? result : result.data || [];
      const normalized = dataArray.map((report) => ({
        ...report,
        id: report.id ?? report.report_id ?? report.reportId ?? report._id ?? null,
      }));

      setReports(normalized);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  // ================= SEARCH FILTER (BY NAME OR CUSTOMER NO) =================
  const filteredReports = Array.isArray(reports)
    ? reports.filter((report) => {
        if (!search.trim()) return true;
        const q = search.trim().toLowerCase();
        const name = String(report.customer_name ?? "").toLowerCase();
        const no = String(report.customer_no ?? "").toLowerCase();
        return name.includes(q) || no.includes(q);
      })
    : [];

  const deleteReport = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this report?"
    );

    if (!confirmDelete) return;

    try {
      const token = localStorage.getItem("token");

      const response = await fetch(`${API_BASE}/reports/${id}`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(
          typeof data.detail === "string"
            ? data.detail
            : JSON.stringify(data.detail)
        );
      }

      setReports((prev) =>
        prev.filter((report) => {
          const reportId = report.id ?? report.report_id ?? report.reportId ?? report._id;
          return String(reportId) !== String(id);
        })
      );
    } catch (err) {
      console.log(err);
      setError(err.message);
    }
  };

  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-gray-100 w-full">
      <Sidebar />

      <div className="p-4 sm:p-6 md:p-10 flex-1 w-full min-w-0">
        <h1 className="text-2xl sm:text-3xl font-bold mb-4 sm:mb-5 text-slate-900">
          Monthly Reports
        </h1>

        {/* SEARCH BAR (BY CUSTOMER NAME OR NO) */}
        <div className="mb-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-3 sm:p-4 shadow-sm">
          <input
            type="text"
            placeholder="Search by customer name or customer no..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full sm:w-80 md:w-96 rounded-lg border border-slate-300 bg-slate-50 px-4 py-2.5 text-sm text-slate-700 outline-none transition focus:border-slate-400 focus:bg-white"
          />
        </div>

        {/* ERROR */}
        {error && (
          <div className="bg-red-100 text-red-600 p-3 mb-4 rounded">
            {error}
          </div>
        )}

        {/* LOADING */}
        {loading ? (
          <p>Loading reports...</p>
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
            <table className="w-full border-collapse text-sm">
              <thead>
                <tr className="bg-slate-50 text-left border-b border-slate-200">
                  <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-600">
                    Customer No
                  </th>
                  <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-600">
                    Customer Name
                  </th>
                  <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-600">
                    Session
                  </th>
                  <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-600">
                    Total Liters
                  </th>
                  <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-600">
                    Total Amount
                  </th>
                  <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-600">
                    Milk Type
                  </th>
                  <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-600">
                    Date
                  </th>
                  <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-600">
                    Action
                  </th>
                </tr>
              </thead>

              <tbody>
                {filteredReports.length > 0 ? (
                  filteredReports.map((report, index) => {
                    const reportId = report.id ?? report.report_id ?? report.reportId ?? report._id;
                    return (
                      <tr
                        key={reportId ?? index}
                        className="border-t border-slate-100 even:bg-slate-50/60 hover:bg-slate-100/70 transition-colors"
                      >
                        <td className="px-4 py-3 text-slate-700">{report.customer_no}</td>
                        <td className="px-4 py-3 font-medium text-slate-900">
                          {report.customer_name}
                        </td>
                        <td className="px-4 py-3 text-slate-700">{report.session}</td>
                        <td className="px-4 py-3 text-slate-700">{report.total_liters}</td>
                        <td className="px-4 py-3 font-semibold text-emerald-700">
                          ₹{report.total_amount}
                        </td>
                        <td className="px-4 py-3 text-slate-700">{report.milk_type}</td>
                        <td className="px-4 py-3 text-slate-700">{report.date}</td>
                        <td className="px-4 py-3">
                          <button
                            onClick={() => deleteReport(reportId)}
                            disabled={!deleteEnabled}
                            title={
                              deleteEnabled
                                ? "Delete report"
                                : "Enable Delete Button in Settings first"
                            }
                            className="inline-flex items-center justify-center rounded-md bg-red-600 px-2.5 py-1 text-xs font-medium text-white shadow-xs transition hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-1 disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:bg-red-600"
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td
                      colSpan="8"
                      className="px-5 py-8 text-center text-slate-500"
                    >
                      No reports found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* DOWNLOAD BUTTONS */}
        <div className="flex gap-4 mb-5 mt-6">
          <a
            href={`${API_BASE}/reports/csv`}
            className="inline-flex items-center justify-center rounded-md border border-black bg-white px-2 py-0 text-sm font-semibold text-black transition hover:bg-orange-100"
          >
            Download CSV
          </a>

          <a
            href={`${API_BASE}/reports/excel`}
            className="inline-flex items-center justify-center rounded-md border border-black bg-white px-2 py-0 text-sm font-semibold text-black transition hover:bg-pink-100"
          >
            Download Excel
          </a>

          <a
            href={`${API_BASE}/reports/pdf`}
            className="inline-flex items-center justify-center rounded-md border border-black bg-white px-2 py-0 text-sm font-semibold text-black transition hover:bg-blue-100"
          >
            Download PDF
          </a>
        </div>
      </div>
    </div>
  );
}