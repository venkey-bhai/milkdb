"use client";

import { useEffect, useState } from "react";

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL || "https://milkdb.onrender.com";

const SETTINGS_CACHE_KEY = "milkdb_app_settings";

export const DEFAULT_APP_SETTINGS = {
  company_name: "",
  address: "",
  contact_details: "",
  email: "",
  delete_enabled: false,
};

function normalizeSettings(data) {
  return {
    company_name: data?.company_name || "",
    address: data?.address || "",
    contact_details: data?.contact_details || "",
    email: data?.email || "",
    delete_enabled: Boolean(data?.delete_enabled),
  };
}

export function getCachedAppSettings() {
  if (typeof window === "undefined") return DEFAULT_APP_SETTINGS;
  try {
    const raw = localStorage.getItem(SETTINGS_CACHE_KEY);
    if (!raw) return DEFAULT_APP_SETTINGS;
    return normalizeSettings(JSON.parse(raw));
  } catch {
    return DEFAULT_APP_SETTINGS;
  }
}

export function setCachedAppSettings(settings) {
  if (typeof window === "undefined") return;
  try {
    const normalized = normalizeSettings(settings);
    localStorage.setItem(SETTINGS_CACHE_KEY, JSON.stringify(normalized));
    window.dispatchEvent(
      new CustomEvent("app-settings-updated", { detail: normalized })
    );
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}

export async function fetchAppSettings() {
  try {
    const res = await fetch(`${API_BASE}/settings`, {
      method: "GET",
      headers: { "Content-Type": "application/json" },
    });
    if (!res.ok) throw new Error("Failed to fetch settings");
    const result = await res.json();
    const normalized = normalizeSettings(result?.data || result);
    setCachedAppSettings(normalized);
    return normalized;
  } catch {
    return getCachedAppSettings();
  }
}

export async function saveAppSettings(payload) {
  const token =
    typeof window !== "undefined" ? localStorage.getItem("token") : null;
  const res = await fetch(`${API_BASE}/settings`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(normalizeSettings(payload)),
  });

  const result = await res.json();
  if (!res.ok) {
    throw new Error(result?.detail || "Failed to save settings");
  }

  const normalized = normalizeSettings(result?.data || payload);
  setCachedAppSettings(normalized);
  return normalized;
}

export async function updateDeletePermission(deleteEnabled) {
  const current = getCachedAppSettings();
  const optimistic = { ...current, delete_enabled: Boolean(deleteEnabled) };
  setCachedAppSettings(optimistic);

  const token =
    typeof window !== "undefined" ? localStorage.getItem("token") : null;
  const res = await fetch(`${API_BASE}/settings/delete-permission`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify({ delete_enabled: Boolean(deleteEnabled) }),
  });

  const result = await res.json();
  if (!res.ok) {
    throw new Error(result?.detail || "Failed to update delete permission");
  }

  const normalized = normalizeSettings(result?.data || optimistic);
  setCachedAppSettings(normalized);
  return normalized;
}

export function useAppSettings() {
  const [settings, setSettings] = useState(DEFAULT_APP_SETTINGS);

  useEffect(() => {
    let active = true;

    const load = async () => {
      const cached = getCachedAppSettings();
      if (active) setSettings(cached);

      const latest = await fetchAppSettings();
      if (active) setSettings(latest);
    };

    load();

    const handleUpdated = (event) => {
      if (active && event.detail) {
        setSettings(normalizeSettings(event.detail));
      }
    };

    window.addEventListener("app-settings-updated", handleUpdated);
    return () => {
      active = false;
      window.removeEventListener("app-settings-updated", handleUpdated);
    };
  }, []);

  return settings;
}
