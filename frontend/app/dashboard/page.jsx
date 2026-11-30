"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import ProtectedRoute from "../../components/ProtectedRoute";
import Sidebar from "../../components/Navbar";

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL || "https://milkdb.onrender.com";

export default function Dashboard() {
  const [stats, setStats] = useState({
    totalCustomers: 0,
    totalMilk: 0,
    monthlyRevenue: 0,
    totalBills: 0,
    totalSalesRevenue: 0,
  });

  const [sessionStats, setSessionStats] = useState({
    morning: {
      milk: 0,
      revenue: 0,
      bills: 0,
      salesRevenue: 0,
    },
    evening: {
      milk: 0,
      revenue: 0,
      bills: 0,
      salesRevenue: 0,
    },
  });

  const [loading, setLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [lastUpdated, setLastUpdated] = useState(null);

  // ================= FETCH DASHBOARD DATA =================
  const fetchDashboardData = useCallback(async () => {
    try {
      const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;

      // ================= API CALLS =================
      const [customersRes, reportsRes, salesRes] = await Promise.all([
        fetch(`${API_BASE}/customers`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }),

        fetch(`${API_BASE}/reports`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }),

        fetch(`${API_BASE}/sales/sales-report`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }),
      ]);

      const customersData = await customersRes.json();
      const reportsData = await reportsRes.json();
      const salesData = await salesRes.json();

      // ================= SAFE DATA EXTRACTION =================
      const customers = Array.isArray(customersData)
        ? customersData
        : customersData?.data || [];

      const reports = Array.isArray(reportsData)
        ? reportsData
        : reportsData?.data || [];

      const sales = Array.isArray(salesData?.data)
        ? salesData.data
        : Array.isArray(salesData)
        ? salesData
        : [];

      // ================= CALCULATIONS =================
      const totalCustomers = customers.length;

      const totalMilk = reports.reduce(
        (sum, report) => sum + Number(report.total_liters || 0),
        0
      );

      const monthlyRevenue = reports.reduce(
        (sum, report) => sum + Number(report.total_amount || 0),
        0
      );

      // Get unique bills count
      const uniqueBills = sales && Array.isArray(sales)
        ? new Set(sales.map((item) => item.id)).size
        : 0;

      // Calculate total sales amount
      const totalSalesRevenue = sales && Array.isArray(sales)
        ? sales.reduce(
            (sum, item) => sum + Number(item.amount || 0),
            0
          )
        : 0;

      // ================= SESSION-WISE CALCULATIONS =================
      const morningMilk = reports
        .filter((r) => r.session && r.session.toLowerCase() === "morning")
        .reduce((sum, r) => sum + Number(r.total_liters || 0), 0);

      const eveningMilk = reports
        .filter((r) => r.session && r.session.toLowerCase() === "evening")
        .reduce((sum, r) => sum + Number(r.total_liters || 0), 0);

      const morningRevenue = reports
        .filter((r) => r.session && r.session.toLowerCase() === "morning")
        .reduce((sum, r) => sum + Number(r.total_amount || 0), 0);

      const eveningRevenue = reports
        .filter((r) => r.session && r.session.toLowerCase() === "evening")
        .reduce((sum, r) => sum + Number(r.total_amount || 0), 0);

      // Count morning/evening bills and calculate revenue
      const morningBills = sales && Array.isArray(sales)
        ? new Set(
            sales
              .filter((s) => s.session && s.session.toLowerCase() === "morning")
              .map((s) => s.id)
          ).size
        : 0;

      const eveningBills = sales && Array.isArray(sales)
        ? new Set(
            sales
              .filter((s) => s.session && s.session.toLowerCase() === "evening")
              .map((s) => s.id)
          ).size
        : 0;

      const morningSalesRevenue = sales && Array.isArray(sales)
        ? sales
            .filter((s) => s.session && s.session.toLowerCase() === "morning")
            .reduce((sum, s) => sum + Number(s.amount || 0), 0)
        : 0;

      const eveningSalesRevenue = sales && Array.isArray(sales)
        ? sales
            .filter((s) => s.session && s.session.toLowerCase() === "evening")
            .reduce((sum, s) => sum + Number(s.amount || 0), 0)
        : 0;

      // ================= UPDATE STATE =================
      setStats({
        totalCustomers,
        totalMilk,
        monthlyRevenue,
        totalBills: uniqueBills,
        totalSalesRevenue,
      });

      setSessionStats({
        morning: {
          milk: morningMilk,
          revenue: morningRevenue,
          bills: morningBills,
          salesRevenue: morningSalesRevenue,
        },
        evening: {
          milk: eveningMilk,
          revenue: eveningRevenue,
          bills: eveningBills,
          salesRevenue: eveningSalesRevenue,
        },
      });

      setLastUpdated(new Date());
    } catch (err) {
      console.error(err);
      setError("Failed to load dashboard data. Please verify your connection or login session.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchDashboardData();
  }, [fetchDashboardData]);

  // Helper calculations
  const totalMilkCombined = sessionStats.morning.milk + sessionStats.evening.milk;
  const morningMilkPercent = totalMilkCombined > 0
    ? Math.round((sessionStats.morning.milk / totalMilkCombined) * 100)
    : 50;
  const eveningMilkPercent = totalMilkCombined > 0 ? 100 - morningMilkPercent : 50;

  const avgMilkPerCustomer = stats.totalCustomers > 0
    ? (stats.totalMilk / stats.totalCustomers).toFixed(1)
    : "0.0";

  const avgProcurementPricePerLiter = stats.totalMilk > 0
    ? (stats.monthlyRevenue / stats.totalMilk).toFixed(2)
    : "0.00";

  const avgSalePerBill = stats.totalBills > 0
    ? (stats.totalSalesRevenue / stats.totalBills).toFixed(2)
    : "0.00";

  const formatCurrency = (amount) => {
    return "₹" + Number(amount || 0).toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 17) return "Good afternoon";
    return "Good evening";
  };

  const formattedDate = new Date().toLocaleDateString("en-IN", {
    weekday: "long",
    year: "numeric",
    month: "short",
    day: "numeric",
  });

  const handleManualRefresh = () => {
    setIsRefreshing(true);
    setError("");
    fetchDashboardData().finally(() => {
      setIsRefreshing(false);
    });
  };

  return (
    <ProtectedRoute>
      <div className="flex flex-col md:flex-row min-h-screen bg-slate-50/70 text-slate-800 w-full">
        {/* Sidebar */}
        <Sidebar />

        {/* Main Content Area */}
        <div className="flex-1 px-3 py-6 sm:px-6 lg:px-10 max-w-7xl mx-auto space-y-6 sm:space-y-8 w-full min-w-0">

          {/* ================= HEADER SECTION ================= */}
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-slate-200/80 pb-6">
            <div className="flex items-start sm:items-center gap-3.5 sm:gap-4.5">
              {/* Milk Buying App Logo */}
              <div className="h-14 w-14 sm:h-16 sm:w-16 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-lg shadow-blue-500/20 shrink-0 ring-4 ring-blue-50">
                <svg className="w-8 h-8 sm:w-9 sm:h-9" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <rect x="36" y="20" width="28" height="6" rx="3" fill="#FFFFFF" />
                  <path d="M40 26 L40 34 L60 34 L60 26 Z" fill="#FFFFFF" opacity="0.95" />
                  <path d="M40 34 L28 47 L28 73 C28 77 32 79 36 79 L64 79 C68 79 72 77 72 73 L72 47 L60 34 Z" fill="#FFFFFF" />
                  <path d="M28 45 C20 47 20 61 28 63" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" />
                  <path d="M72 45 C80 47 80 61 72 63" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" />
                  <path d="M50 48 C46 54 44 57 44 61 C44 64.3 46.7 67 50 67 C53.3 67 56 64.3 56 61 C56 57 54 54 50 48 Z" fill="#2563EB" />
                  <circle cx="47.5" cy="59" r="1.5" fill="#FFFFFF" opacity="0.8" />
                </svg>
              </div>

              <div>
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-blue-700 bg-blue-100/70 px-2 py-0.5 rounded-md border border-blue-200">
                    Milk Buying App
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800">
                    <span className="relative flex h-2 w-2">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                    </span>
                    Live Dairy Operations
                  </span>
                  <span className="text-xs text-slate-400">•</span>
                  <span className="text-xs font-medium text-slate-500">{formattedDate}</span>
                  {lastUpdated && (
                    <>
                      <span className="text-xs text-slate-400">•</span>
                      <span className="text-xs text-slate-400">
                        Synced {lastUpdated.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                      </span>
                    </>
                  )}
                </div>

                <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                  {getGreeting()}, <span className="text-blue-600 font-bold">Manager</span>
                </h1>
                <p className="text-sm text-slate-500 mt-0.5">
                  Real-time procurement, retail sales, and session analytics
                </p>
              </div>
            </div>

            {/* Quick Actions & Refresh */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={handleManualRefresh}
                disabled={isRefreshing || loading}
                aria-label="Refresh Dashboard"
                className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-md shadow-xs hover:bg-slate-50 transition duration-150 active:scale-95 disabled:opacity-50 cursor-pointer"
              >
                <svg
                  className={`w-3.5 h-3.5 text-slate-500 ${isRefreshing ? "animate-spin" : ""}`}
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth="2.5"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
                {isRefreshing ? "Syncing..." : "Refresh"}
              </button>

              <Link
                href="/milk-entry"
                className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-white bg-blue-600 rounded-md shadow-xs hover:bg-blue-700 transition duration-150 active:scale-95"
              >
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                </svg>
                Milk Entry
              </Link>

              <Link
                href="/sales"
                className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-white bg-blue-600 rounded-md shadow-xs hover:bg-blue-700 transition duration-150 active:scale-95"
              >
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 10.5V6a3.75 3.75 0 10-7.5 0v4.5m11.356-1.993l1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 01-1.12-1.243l1.264-12A1.125 1.125 0 015.513 7.5h12.974c.576 0 1.059.435 1.119 1.007zM8.625 10.5a.375.375 0 11-.75 0 .375.375 0 01.75 0zm7.5 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z" />
                </svg>
                New Sale
              </Link>
            </div>
          </div>

          {/* ================= ERROR STATE ================= */}
          {error && (
            <div className="flex items-center justify-between p-4 bg-red-50/90 border border-red-200 rounded-2xl text-red-700 text-sm shadow-xs">
              <div className="flex items-center gap-3">
                <svg className="w-5 h-5 text-red-500 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span>{error}</span>
              </div>
              <button
                onClick={() => fetchDashboardData(true)}
                className="px-2.5 py-1 text-xs font-medium text-red-700 hover:text-red-800 bg-red-100 hover:bg-red-200 border border-red-200 rounded-md transition cursor-pointer"
              >
                Retry
              </button>
            </div>
          )}

          {/* ================= SKELETON LOADING STATE ================= */}
          {loading ? (
            <div className="space-y-8 animate-pulse">
              {/* Top KPI Cards Skeleton */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
                {[1, 2, 3, 4, 5].map((item) => (
                  <div key={item} className="h-32 bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs flex flex-col justify-between">
                    <div className="h-4 bg-slate-200 rounded-md w-1/2"></div>
                    <div className="h-8 bg-slate-200 rounded-lg w-3/4"></div>
                    <div className="h-3 bg-slate-100 rounded-md w-2/3"></div>
                  </div>
                ))}
              </div>

              {/* Session Cards Skeleton */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="h-64 bg-white rounded-2xl p-6 border border-slate-200/80"></div>
                <div className="h-64 bg-white rounded-2xl p-6 border border-slate-200/80"></div>
              </div>
            </div>
          ) : (
            <>
              {/* ================= TOP KPI METRIC CARDS ================= */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 sm:gap-5">

                {/* 1. TOTAL CUSTOMERS */}
                <div className="group relative bg-white/90 backdrop-blur-xs p-5 rounded-2xl border border-slate-200/80 shadow-xs hover:shadow-md hover:border-blue-300 transition-all duration-200">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Total Customers
                    </span>
                    <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center group-hover:scale-110 transition duration-200">
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                      </svg>
                    </div>
                  </div>
                  <div className="text-3xl font-extrabold text-slate-900 tracking-tight">
                    {stats.totalCustomers}
                  </div>
                  <div className="mt-2.5 flex items-center text-xs font-medium text-slate-500">
                    <span className="inline-flex items-center text-blue-600 font-semibold mr-1.5">
                      ● Active
                    </span>
                    Suppliers registered
                  </div>
                </div>

                {/* 2. MILK COLLECTED */}
                <div className="group relative bg-white/90 backdrop-blur-xs p-5 rounded-2xl border border-slate-200/80 shadow-xs hover:shadow-md hover:border-emerald-300 transition-all duration-200">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Milk Collected
                    </span>
                    <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center group-hover:scale-110 transition duration-200">
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
                      </svg>
                    </div>
                  </div>
                  <div className="text-3xl font-extrabold text-emerald-600 tracking-tight">
                    {stats.totalMilk.toFixed(1)} <span className="text-lg font-semibold text-slate-500">L</span>
                  </div>
                  <div className="mt-2.5 flex items-center text-xs font-medium text-slate-500">
                    <span className="text-emerald-700 font-semibold mr-1">~{avgMilkPerCustomer} L</span> / supplier avg
                  </div>
                </div>

                {/* 3. MONTHLY REVENUE (MILK PROCUREMENT) */}
                <div className="group relative bg-white/90 backdrop-blur-xs p-5 rounded-2xl border border-slate-200/80 shadow-xs hover:shadow-md hover:border-purple-300 transition-all duration-200">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Procurement Cost
                    </span>
                    <div className="w-9 h-9 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center group-hover:scale-110 transition duration-200">
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </div>
                  </div>
                  <div className="text-2xl sm:text-3xl font-extrabold text-purple-600 tracking-tight truncate">
                    {formatCurrency(stats.monthlyRevenue)}
                  </div>
                  <div className="mt-2.5 flex items-center text-xs font-medium text-slate-500">
                    <span className="text-purple-700 font-semibold mr-1">₹{avgProcurementPricePerLiter}</span> / L avg rate
                  </div>
                </div>

                {/* 4. TOTAL BILLS SOLD */}
                <div className="group relative bg-white/90 backdrop-blur-xs p-5 rounded-2xl border border-slate-200/80 shadow-xs hover:shadow-md hover:border-amber-300 transition-all duration-200">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Bills Issued
                    </span>
                    <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center group-hover:scale-110 transition duration-200">
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                    </div>
                  </div>
                  <div className="text-3xl font-extrabold text-amber-600 tracking-tight">
                    {stats.totalBills}
                  </div>
                  <div className="mt-2.5 flex items-center text-xs font-medium text-slate-500">
                    <span className="text-amber-700 font-semibold mr-1">{sessionStats.morning.bills} AM</span> / {sessionStats.evening.bills} PM
                  </div>
                </div>

                {/* 5. SALES REVENUE */}
                <div className="group relative bg-white/90 backdrop-blur-xs p-5 rounded-2xl border border-slate-200/80 shadow-xs hover:shadow-md hover:border-rose-300 transition-all duration-200">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Sales Revenue
                    </span>
                    <div className="w-9 h-9 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center group-hover:scale-110 transition duration-200">
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                      </svg>
                    </div>
                  </div>
                  <div className="text-2xl sm:text-3xl font-extrabold text-rose-600 tracking-tight truncate">
                    {formatCurrency(stats.totalSalesRevenue)}
                  </div>
                  <div className="mt-2.5 flex items-center text-xs font-medium text-slate-500">
                    <span className="text-rose-700 font-semibold mr-1">₹{avgSalePerBill}</span> / bill avg
                  </div>
                </div>

              </div>

              {/* ================= SESSION SPLIT PROGRESS BAR ================= */}
              <div className="bg-white/90 backdrop-blur-xs p-5 sm:p-6 rounded-2xl border border-slate-200/80 shadow-xs">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                  <div>
                    <h3 className="text-base font-bold text-slate-900">
                      Collection Distribution by Shift
                    </h3>
                    <p className="text-xs text-slate-500">
                      Ratio between Morning and Evening milk intake
                    </p>
                  </div>
                  <div className="flex items-center gap-4 text-xs font-semibold">
                    <div className="flex items-center gap-1.5 text-amber-700">
                      <span className="w-3 h-3 rounded-full bg-amber-400"></span>
                      Morning ({morningMilkPercent}%)
                    </div>
                    <div className="flex items-center gap-1.5 text-indigo-700">
                      <span className="w-3 h-3 rounded-full bg-indigo-500"></span>
                      Evening ({eveningMilkPercent}%)
                    </div>
                  </div>
                </div>

                <div className="w-full bg-slate-100 h-3 rounded-full overflow-hidden flex shadow-inner">
                  <div
                    style={{ width: `${morningMilkPercent}%` }}
                    className="bg-gradient-to-r from-amber-400 to-orange-400 transition-all duration-500"
                    title={`Morning: ${morningMilkPercent}%`}
                  ></div>
                  <div
                    style={{ width: `${eveningMilkPercent}%` }}
                    className="bg-gradient-to-r from-indigo-500 to-violet-500 transition-all duration-500"
                    title={`Evening: ${eveningMilkPercent}%`}
                  ></div>
                </div>
              </div>

              {/* ================= SESSION-WISE DETAILED CARDS ================= */}
              <div>
                <div className="flex items-center justify-between mb-5">
                  <div>
                    <h2 className="text-xl font-bold text-slate-900 tracking-tight">
                      Session-Wise Analytics
                    </h2>
                    <p className="text-xs text-slate-500">
                      Detailed breakdown of morning procurement vs evening operations
                    </p>
                  </div>
                  <span className="text-xs font-medium px-3 py-1 bg-slate-100 text-slate-600 rounded-full">
                    2 Active Shifts
                  </span>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

                  {/* MORNING SESSION CARD */}
                  <div className="relative bg-gradient-to-b from-amber-50/60 to-white p-6 rounded-2xl border border-amber-200/80 shadow-xs hover:shadow-md transition-all duration-200">
                    <div className="flex items-center justify-between pb-4 border-b border-amber-100">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-300 text-amber-700 flex items-center justify-center text-xl shadow-xs">
                          🌅
                        </div>
                        <div>
                          <h3 className="text-lg font-bold text-slate-900">
                            Morning Shift
                          </h3>
                          <p className="text-xs text-amber-700 font-medium">
                            Early Procurement & Morning Retail
                          </p>
                        </div>
                      </div>
                      <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-amber-100 text-amber-800 border border-amber-200">
                        Shift 01
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-4 mt-5">
                      <div className="bg-white/80 p-3.5 rounded-xl border border-amber-100 shadow-2xs">
                        <span className="text-xs font-medium text-slate-500">Milk Collected</span>
                        <div className="text-xl font-extrabold text-amber-700 mt-1">
                          {sessionStats.morning.milk.toFixed(2)} <span className="text-xs font-semibold text-slate-500">L</span>
                        </div>
                      </div>

                      <div className="bg-white/80 p-3.5 rounded-xl border border-amber-100 shadow-2xs">
                        <span className="text-xs font-medium text-slate-500">Milk Revenue / Cost</span>
                        <div className="text-xl font-extrabold text-amber-700 mt-1 truncate">
                          {formatCurrency(sessionStats.morning.revenue)}
                        </div>
                      </div>

                      <div className="bg-white/80 p-3.5 rounded-xl border border-amber-100 shadow-2xs">
                        <span className="text-xs font-medium text-slate-500">Bills Sold</span>
                        <div className="text-xl font-extrabold text-amber-700 mt-1">
                          {sessionStats.morning.bills}
                        </div>
                      </div>

                      <div className="bg-white/80 p-3.5 rounded-xl border border-amber-100 shadow-2xs">
                        <span className="text-xs font-medium text-slate-500">Sales Revenue</span>
                        <div className="text-xl font-extrabold text-amber-700 mt-1 truncate">
                          {formatCurrency(sessionStats.morning.salesRevenue)}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* EVENING SESSION CARD */}
                  <div className="relative bg-gradient-to-b from-indigo-50/60 to-white p-6 rounded-2xl border border-indigo-200/80 shadow-xs hover:shadow-md transition-all duration-200">
                    <div className="flex items-center justify-between pb-4 border-b border-indigo-100">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-300 text-indigo-700 flex items-center justify-center text-xl shadow-xs">
                          🌙
                        </div>
                        <div>
                          <h3 className="text-lg font-bold text-slate-900">
                            Evening Shift
                          </h3>
                          <p className="text-xs text-indigo-700 font-medium">
                            Dusk Procurement & Closing Retail
                          </p>
                        </div>
                      </div>
                      <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-indigo-100 text-indigo-800 border border-indigo-200">
                        Shift 02
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-4 mt-5">
                      <div className="bg-white/80 p-3.5 rounded-xl border border-indigo-100 shadow-2xs">
                        <span className="text-xs font-medium text-slate-500">Milk Collected</span>
                        <div className="text-xl font-extrabold text-indigo-700 mt-1">
                          {sessionStats.evening.milk.toFixed(2)} <span className="text-xs font-semibold text-slate-500">L</span>
                        </div>
                      </div>

                      <div className="bg-white/80 p-3.5 rounded-xl border border-indigo-100 shadow-2xs">
                        <span className="text-xs font-medium text-slate-500">Milk Revenue / Cost</span>
                        <div className="text-xl font-extrabold text-indigo-700 mt-1 truncate">
                          {formatCurrency(sessionStats.evening.revenue)}
                        </div>
                      </div>

                      <div className="bg-white/80 p-3.5 rounded-xl border border-indigo-100 shadow-2xs">
                        <span className="text-xs font-medium text-slate-500">Bills Sold</span>
                        <div className="text-xl font-extrabold text-indigo-700 mt-1">
                          {sessionStats.evening.bills}
                        </div>
                      </div>

                      <div className="bg-white/80 p-3.5 rounded-xl border border-indigo-100 shadow-2xs">
                        <span className="text-xs font-medium text-slate-500">Sales Revenue</span>
                        <div className="text-xl font-extrabold text-indigo-700 mt-1 truncate">
                          {formatCurrency(sessionStats.evening.salesRevenue)}
                        </div>
                      </div>
                    </div>
                  </div>

                </div>
              </div>

              {/* ================= QUICK OPERATIONS LAUNCHPAD ================= */}
              <div className="border-t border-slate-200/80 pt-6">
                <h3 className="text-base font-bold text-slate-900 mb-4">
                  Quick Operations Center
                </h3>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <Link
                    href="/milk-entry"
                    className="p-4 bg-white/90 border border-slate-200/80 rounded-2xl shadow-xs hover:shadow-md hover:border-blue-400 hover:bg-blue-50/30 transition-all duration-200 group"
                  >
                    <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center mb-3 group-hover:scale-110 transition duration-200">
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3m0 0v3m0-3h3m-3 0H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </div>
                    <div className="font-bold text-sm text-slate-900">Record Entry</div>
                    <div className="text-xs text-slate-500 mt-0.5">Collect morning/evening milk</div>
                  </Link>

                  <Link
                    href="/sales"
                    className="p-4 bg-white/90 border border-slate-200/80 rounded-2xl shadow-xs hover:shadow-md hover:border-emerald-400 hover:bg-emerald-50/30 transition-all duration-200 group"
                  >
                    <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center mb-3 group-hover:scale-110 transition duration-200">
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                      </svg>
                    </div>
                    <div className="font-bold text-sm text-slate-900">POS / Sales</div>
                    <div className="text-xs text-slate-500 mt-0.5">Bill counter for milk & products</div>
                  </Link>

                  <Link
                    href="/customers"
                    className="p-4 bg-white/90 border border-slate-200/80 rounded-2xl shadow-xs hover:shadow-md hover:border-purple-400 hover:bg-purple-50/30 transition-all duration-200 group"
                  >
                    <div className="w-10 h-10 rounded-xl bg-purple-100 text-purple-600 flex items-center justify-center mb-3 group-hover:scale-110 transition duration-200">
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                      </svg>
                    </div>
                    <div className="font-bold text-sm text-slate-900">Suppliers</div>
                    <div className="text-xs text-slate-500 mt-0.5">Manage customer accounts</div>
                  </Link>

                  <Link
                    href="/reports"
                    className="p-4 bg-white/90 border border-slate-200/80 rounded-2xl shadow-xs hover:shadow-md hover:border-amber-400 hover:bg-amber-50/30 transition-all duration-200 group"
                  >
                    <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-600 flex items-center justify-center mb-3 group-hover:scale-110 transition duration-200">
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                      </svg>
                    </div>
                    <div className="font-bold text-sm text-slate-900">Reports</div>
                    <div className="text-xs text-slate-500 mt-0.5">View statements & ledger</div>
                  </Link>
                </div>
              </div>
            </>
          )}

        </div>
      </div>
    </ProtectedRoute>
  );
}
