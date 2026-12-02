"use client";

import { useEffect, useState } from "react";
import { ProtectedRoute, Sidebar } from "../../components/AppComponents";
import {
  DEFAULT_APP_SETTINGS,
  fetchAppSettings,
  getCachedAppSettings,
  saveAppSettings,
  updateDeletePermission,
} from "../../utils/settings";

export default function SettingsPage() {
  const [formData, setFormData] = useState(DEFAULT_APP_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [togglingDelete, setTogglingDelete] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const loadSettings = async () => {
      setFormData(getCachedAppSettings());
      const latest = await fetchAppSettings();
      if (active) {
        setFormData(latest);
        setLoading(false);
      }
    };

    loadSettings();

    return () => {
      active = false;
    };
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleCheckboxChange = async (e) => {
    const checked = e.target.checked;
    setError("");
    setMessage("");

    setFormData((prev) => ({
      ...prev,
      delete_enabled: checked,
    }));

    try {
      setTogglingDelete(true);
      const updated = await updateDeletePermission(checked);
      setFormData((prev) => ({
        ...prev,
        delete_enabled: updated.delete_enabled,
      }));
      setMessage(
        updated.delete_enabled
          ? "Delete buttons are now ENABLED across the app."
          : "Delete buttons are now DISABLED across the app."
      );
    } catch (err) {
      setError(err.message || "Failed to update delete permission");
    } finally {
      setTogglingDelete(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    setSaving(true);

    try {
      const saved = await saveAppSettings(formData);
      setFormData(saved);
      setMessage("Company settings saved successfully.");
    } catch (err) {
      setError(err.message || "Failed to save settings.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <ProtectedRoute>
      <div className="flex flex-col md:flex-row min-h-screen bg-slate-50/70 text-slate-800 w-full">
        <Sidebar />

        <div className="flex-1 p-4 sm:p-6 md:p-10 w-full min-w-0">
          <div className="max-w-3xl mx-auto space-y-6">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
                Settings
              </h1>
              <p className="text-sm text-slate-500 mt-1">
                Configure company details and control delete button permissions
              </p>
            </div>

            {error && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {error}
              </div>
            )}

            {message && (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
                {message}
              </div>
            )}

            {loading ? (
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm text-sm text-slate-500">
                Loading settings...
              </div>
            ) : (
              <form onSubmit={handleSave} className="space-y-6">
                {/* Company Details Card */}
                <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-4">
                  <h2 className="text-lg font-semibold text-slate-900 border-b border-slate-100 pb-3">
                    Company Details
                  </h2>

                  <div>
                    <label
                      htmlFor="company_name"
                      className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5"
                    >
                      Company Name
                    </label>
                    <input
                      id="company_name"
                      type="text"
                      name="company_name"
                      placeholder="Enter company name"
                      value={formData.company_name}
                      onChange={handleChange}
                      className="w-full rounded-lg border border-slate-300 bg-slate-50 px-4 py-2.5 text-sm text-slate-800 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-500/20"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="address"
                      className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5"
                    >
                      Address
                    </label>
                    <textarea
                      id="address"
                      name="address"
                      rows={3}
                      placeholder="Enter company address"
                      value={formData.address}
                      onChange={handleChange}
                      className="w-full rounded-lg border border-slate-300 bg-slate-50 px-4 py-2.5 text-sm text-slate-800 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-500/20"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="contact_details"
                        className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5"
                      >
                        Contact Details
                      </label>
                      <input
                        id="contact_details"
                        type="text"
                        name="contact_details"
                        placeholder="Enter phone / contact number"
                        value={formData.contact_details}
                        onChange={handleChange}
                        className="w-full rounded-lg border border-slate-300 bg-slate-50 px-4 py-2.5 text-sm text-slate-800 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-500/20"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="email"
                        className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5"
                      >
                        Email ID
                      </label>
                      <input
                        id="email"
                        type="email"
                        name="email"
                        placeholder="Enter company email ID"
                        value={formData.email}
                        onChange={handleChange}
                        className="w-full rounded-lg border border-slate-300 bg-slate-50 px-4 py-2.5 text-sm text-slate-800 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-500/20"
                      />
                    </div>
                  </div>

                  <div className="pt-2 flex justify-end">
                    <button
                      type="submit"
                      disabled={saving}
                      className="inline-flex items-center justify-center rounded-md bg-blue-600 px-3 py-1.5 text-xs font-medium text-white shadow-xs transition hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-1 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {saving ? "Saving..." : "Save"}
                    </button>
                  </div>
                </div>

                {/* Delete Permission Control Card */}
                <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-start gap-3">
                      <input
                        id="delete_enabled"
                        type="checkbox"
                        checked={formData.delete_enabled}
                        onChange={handleCheckboxChange}
                        disabled={togglingDelete}
                        className="mt-1 h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                      />
                      <div>
                        <label
                          htmlFor="delete_enabled"
                          className="text-sm font-semibold text-slate-900 cursor-pointer flex items-center gap-2"
                        >
                          Enable Delete Button
                          <span
                            className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                              formData.delete_enabled
                                ? "bg-emerald-100 text-emerald-700"
                                : "bg-red-100 text-red-700"
                            }`}
                          >
                            {formData.delete_enabled ? "Enabled" : "Disabled"}
                          </span>
                        </label>
                        <p className="text-xs text-slate-500 mt-1">
                          Check this box to enable Delete buttons across Customers, Reports, Sales, and Admin Panel. Uncheck to disable Delete buttons.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
}
