"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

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
  { href: "/logout", label: "Logout" },
];

export default function Sidebar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = usePathname();

  return (
    <aside className="w-full bg-slate-50 text-slate-700 md:sticky md:top-0 md:h-screen md:w-60 md:shrink-0 flex flex-col z-30 shadow-xs md:shadow-none border-r border-slate-200">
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
