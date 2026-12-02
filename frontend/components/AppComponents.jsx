"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

// ================= NAVIGATION CONFIG =================
const navItems = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/customers", label: "Customers" },
  { href: "/milk-entry", label: "Milk Entry" },
  { href: "/reports", label: "Reports" },
  { href: "/admin", label: "Admin Panel" },
  { href: "/sales", label: "Sales & Billing" },
  { href: "/monthlyReport", label: "Monthly Sales Report" },
  { href: "/monthlyBuyingReport", label: "Monthly Buying Report" },
  { href: "/loan/create", label: "Create Loan" },
  { href: "/loan", label: "Loan Management" },
  { href: "/settings", label: "Settings" },
  { href: "/logout", label: "Logout" },
];

// ================= SIDEBAR / NAVBAR =================
export function Sidebar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = usePathname();

  return (
    <aside className="w-full bg-slate-50 text-slate-700 md:sticky md:top-0 md:h-screen md:w-60 md:shrink-0 flex flex-col z-30 shadow-xs md:shadow-none border-r border-slate-200 print:hidden">
      {/* Mobile Bar with Toggle Button */}
      <div className="md:hidden flex items-center justify-between px-4 py-3 border-b border-slate-200 bg-white">
        <span className="text-sm font-semibold text-slate-800">Menu</span>
        <button
          type="button"
          className="p-1.5 rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle navigation menu"
        >
          {menuOpen ? (
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          ) : (
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          )}
        </button>
      </div>

      {/* Navigation Links */}
      <nav
        className={`${
          menuOpen ? "block" : "hidden"
        } md:flex md:flex-col flex-1 px-3 py-4 overflow-y-auto space-y-1`}
      >
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          const isLogout = item.href === "/logout";

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMenuOpen(false)}
              className={`block px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                isActive
                  ? "bg-blue-600 text-white font-semibold shadow-xs"
                  : isLogout
                  ? "text-red-600 hover:bg-red-50 hover:text-red-700"
                  : "text-slate-700 hover:bg-slate-200/70 hover:text-slate-900"
              }`}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}

// ================= PROTECTED ROUTE =================
export function ProtectedRoute({ children }) {
  const router = useRouter();

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      router.push("/login");
    }
  }, [router]);

  return children;
}

// ================= SHARED REPORT HELPERS =================
export const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

export function getDateParts(dateStr) {
  if (!dateStr) return { year: null, month: null };
  const match = String(dateStr).match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (match) {
    return { year: Number(match[1]), month: Number(match[2]) };
  }
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return { year: null, month: null };
  return { year: d.getFullYear(), month: d.getMonth() + 1 };
}

export function getPeriodLabel(month, year) {
  if (month && year) return `${MONTHS[Number(month) - 1]} ${year}`;
  if (month) return `${MONTHS[Number(month) - 1]} (All Years)`;
  if (year) return `Year ${year}`;
  return "All Months";
}

export function formatCurrency(amount) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
  }).format(amount || 0);
}

// ================= SHARED REPORT UI COMPONENTS =================
export function ReportPageHeader({ title, subtitle, loading, onRefresh, onPrint }) {
  return (
    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-slate-200/80 pb-5 print:hidden">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
          {title}
        </h1>
        <p className="text-sm text-slate-500 mt-1">{subtitle}</p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={onRefresh}
          disabled={loading}
          className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 shadow-xs transition hover:bg-slate-50 disabled:opacity-50"
        >
          <svg
            className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
            />
          </svg>
          {loading ? "Refreshing..." : "Refresh"}
        </button>

        <button
          type="button"
          onClick={onPrint}
          className="inline-flex items-center gap-1.5 rounded-md bg-blue-600 px-2.5 py-1 text-xs font-medium text-white shadow-xs transition hover:bg-blue-700"
        >
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z"
            />
          </svg>
          Print Report
        </button>
      </div>
    </div>
  );
}

export function ReportSummaryCards({ cards }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 print:hidden">
      {cards.map((card) => (
        <div
          key={card.label}
          className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs"
        >
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            {card.label}
          </p>
          <p className={`mt-1.5 text-2xl font-bold ${card.valueClass || "text-slate-900"}`}>
            {card.value}
          </p>
        </div>
      ))}
    </div>
  );
}

export function ReportFilterBar({
  idPrefix,
  month,
  onMonthChange,
  year,
  onYearChange,
  search,
  onSearchChange,
  searchLabel,
  searchPlaceholder,
  loading,
  onReset,
  onRefresh,
}) {
  const hasFilters = Boolean(month || year || search.trim());

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-sm print:hidden">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
        <div>
          <label
            htmlFor={`${idPrefix}-month`}
            className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5"
          >
            Month Filter
          </label>
          <div className="relative">
            <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                />
              </svg>
            </span>
            <select
              id={`${idPrefix}-month`}
              value={month}
              onChange={(e) => onMonthChange(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-slate-50/70 pl-9 pr-3 py-2.5 text-sm text-slate-800 shadow-xs outline-none transition focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-500/20"
            >
              <option value="">All Months</option>
              {MONTHS.map((name, i) => (
                <option key={name} value={i + 1}>
                  {name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label
            htmlFor={`${idPrefix}-year`}
            className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5"
          >
            Year
          </label>
          <div className="relative">
            <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            </span>
            <input
              id={`${idPrefix}-year`}
              type="number"
              min="2000"
              max="2100"
              value={year}
              onChange={(e) => onYearChange(e.target.value)}
              placeholder="All Years (e.g. 2026)"
              className="w-full rounded-xl border border-slate-300 bg-slate-50/70 pl-9 pr-3.5 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 shadow-xs outline-none transition focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-500/20"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor={`${idPrefix}-search`}
            className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5"
          >
            {searchLabel}
          </label>
          <div className="relative">
            <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
            </span>
            <input
              id={`${idPrefix}-search`}
              type="text"
              placeholder={searchPlaceholder}
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-slate-50/70 pl-9 pr-3.5 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 shadow-xs outline-none transition focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-500/20"
            />
          </div>
        </div>

        <div className="flex items-center gap-2 lg:justify-end">
          {hasFilters && (
            <button
              type="button"
              onClick={onReset}
              className="rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 shadow-xs transition hover:bg-slate-100"
            >
              Clear Filters
            </button>
          )}
          <button
            type="button"
            onClick={onRefresh}
            disabled={loading}
            className="rounded-md bg-blue-600 px-3 py-1.5 text-xs font-medium text-white shadow-xs transition hover:bg-blue-700 disabled:opacity-50"
          >
            {loading ? "Loading..." : "Get Report"}
          </button>
        </div>
      </div>
    </div>
  );
}

export function PrintableCompanyHeader({ companySettings, title, largeTitle = false }) {
  return (
    <div className="hidden print:block text-center px-6 pt-6 pb-2 border-b border-slate-200 mb-4">
      {companySettings?.company_name && (
        <h2 className="text-xl font-bold text-slate-900">
          {companySettings.company_name}
        </h2>
      )}
      {companySettings?.address && (
        <p className="text-xs text-slate-600">{companySettings.address}</p>
      )}
      {(companySettings?.contact_details || companySettings?.email) && (
        <p className="text-xs text-slate-600 mb-2">
          {[companySettings.contact_details, companySettings.email]
            .filter(Boolean)
            .join(" | ")}
        </p>
      )}
      <h1 className={largeTitle ? "text-3xl font-bold" : "text-lg font-bold text-slate-800 mt-1"}>
        {title}
      </h1>
    </div>
  );
}

export function SessionBadge({ session }) {
  if (!session) return <span className="text-slate-400">—</span>;
  const isMorning = String(session).toLowerCase() === "morning";
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
        isMorning ? "bg-amber-100 text-amber-800" : "bg-indigo-100 text-indigo-800"
      }`}
    >
      {session}
    </span>
  );
}

export function ReportLoadingState({ message }) {
  return (
    <div className="flex flex-col items-center justify-center py-14 gap-3 text-slate-500">
      <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-500 border-t-transparent"></div>
      <p className="text-sm">{message}</p>
    </div>
  );
}
