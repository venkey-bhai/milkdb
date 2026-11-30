"use client";

import { useState } from "react";
import Link from "next/link";

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL || "https://milkdb.onrender.com";

export default function ForgotPasswordPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleReset = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    try {
      const formData = new URLSearchParams();
      formData.append("username", username);
      formData.append("password", password);
      formData.append("confirm_password", confirmPassword);

      const response = await fetch(
        `${API_BASE}/admin/password-reset-request`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/x-www-form-urlencoded",
          },
          body: formData,
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setError(data.detail || "Password reset failed");
        return;
      }

      setSuccess(data.message || "Password reset successfully");
      setPassword("");
      setConfirmPassword("");
    } catch (err) {
      console.log(err);
      setError("Server error. Try again.");
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-100 p-4">
      <form
        onSubmit={handleReset}
        className="w-full max-w-[360px] rounded-xl bg-white p-6 sm:p-8 shadow-sm"
      >
        <h1 className="mb-5 text-center text-2xl font-bold">
          Reset Password
        </h1>

        {error && (
          <div className="mb-4 rounded bg-red-100 p-2 text-sm text-red-600">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-4 rounded bg-green-100 p-2 text-sm text-green-600">
            {success}
          </div>
        )}

        <input
          type="text"
          name="username"
          placeholder="Username"
          value={username}
          autoComplete="username"
          required
          onChange={(e) => setUsername(e.target.value)}
          className="mb-4 w-full rounded border p-3 focus:outline-none focus:ring-2 focus:ring-blue-400"
        />

        <div className="relative mb-4">
          <input
            type={showPassword ? "text" : "password"}
            name="password"
            placeholder="New Password"
            value={password}
            autoComplete="new-password"
            required
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded border p-3 pr-10 focus:outline-none focus:ring-2 focus:ring-blue-400"
          />
          <button
            type="button"
            onClick={() => setShowPassword((visible) => !visible)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-600 hover:text-gray-800"
            aria-label={showPassword ? "Hide password" : "Show password"}
          >
            {showPassword ? "Hide" : "Show"}
          </button>
        </div>

        <input
          type={showPassword ? "text" : "password"}
          name="confirm_password"
          placeholder="Confirm Password"
          value={confirmPassword}
          autoComplete="new-password"
          required
          onChange={(e) => setConfirmPassword(e.target.value)}
          className="mb-4 w-full rounded border p-3 focus:outline-none focus:ring-2 focus:ring-blue-400"
        />

        <button
          type="submit"
          className="w-full rounded-md bg-blue-600 px-2.5 py-2 text-xs font-medium text-white shadow-xs transition hover:bg-blue-700"
        >
          Reset Password
        </button>

        <div className="mt-3 text-center">
          <Link
            href="/login"
            className="text-sm text-blue-600 hover:text-blue-800 hover:underline"
          >
            Back to login
          </Link>
        </div>
      </form>
    </div>
  );
}
