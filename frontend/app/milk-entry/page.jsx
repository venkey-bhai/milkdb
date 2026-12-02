"use client";

import { useState,useEffect } from "react";
import { Sidebar } from "../../components/AppComponents";


const API_BASE =
  process.env.NEXT_PUBLIC_API_URL || "https://milkdb.onrender.com";

export default function MilkEntry() {
 const [formData, setFormData] = useState({
  customer_no: "",
  date: new Date().toISOString().split("T")[0],
  session: "",
  liters: "",
  rate: ""
});

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [customers, setCustomers] = useState([]);

  // ================= HANDLE CHANGE =================
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  // ================= CUS NO FROP DOWN FUNC =================  
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      setError("Login required to load customers.");
      return;
    }

    fetch(`${API_BASE}/customers`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`
      }
    })
      .then((res) => res.json())
      .then((data) => {
        // If API returns { customers: [...] } or directly [...]
        setCustomers(data.customers ?? data ?? []);
      })
      .catch((err) => {
        console.log(err);
        setCustomers([]);
        setError("Failed to load customers.");
      });
  }, []);

  // ================= SUBMIT MILK ENTRY =================
 const handleSubmit = async (e) => {
    e.preventDefault();
  try {
    const token = localStorage.getItem("token");

    const response = await fetch(`${API_BASE}/milk-entry`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({
        customer_no: Number(formData.customer_no),
        date: formData.date,
        session: formData.session,
        liters: parseFloat(formData.liters),
        rate: parseFloat(formData.rate)
      })
    });

    const data = await response.json();
    console.log("API response:", data);

    if (!response.ok) {
      throw new Error(data.detail || "Failed to save milk entry");
    }

    setMessage("Milk entry saved successfully!");

    // reset form
    setFormData({
      customer_no: "",
      date: new Date().toISOString().split("T")[0],
      session: "",
      liters: "",
      rate: 30
    });

  } catch (err) {
    console.error(err);
    setError(err.message);
  }
};

  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-gray-100 w-full">

      {/* Sidebar */}
      <Sidebar />

      {/* Main Content */}
      <div className="p-4 sm:p-6 md:p-10 flex-1 w-full min-w-0">

        <h1 className="text-2xl sm:text-3xl font-bold mb-4 sm:mb-5">
          Milk Entry
        </h1>

        <div className="bg-white p-4 sm:p-6 rounded-xl shadow-sm max-w-2xl w-full">

          {/* Success Message */}
          {message && (
            <div className="bg-green-100 text-green-600 p-3 mb-4 rounded">
              {message}
            </div>
          )}

          {/* Error Message */}
          {error && (
            <div className="bg-red-100 text-red-600 p-3 mb-4 rounded">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">

            <select
              name="customer_no"
              value={formData.customer_no}
              onChange={handleChange}
              className="w-full p-3 border rounded"
              required
            >
              <option value="">Select Customer</option>

              {Array.isArray(customers) && customers.map((customer) => (
                <option
                  key={customer.id}
                  value={customer.customer_no}
                >
                  {customer.customer_no} - {customer.name}
                </option>
              ))}
            </select>

            <input
              type="date"
              name="date"
              value={formData.date}
              onChange={handleChange}
              className="w-full p-3 border rounded"
              required
            />

            <input
              type="number"
              name="liters"
              placeholder="Quantity (liters)"
              value={formData.liters}
              onChange={handleChange}
              className="w-full p-3 border rounded"
              required
            />
           
              
              <select
               name="milk_type" 
              value={formData.milk_type}
              onChange={handleChange}
              className="w-full p-3 border rounded"
                required>
                  <option value="">Select Milk Type</option>
                  <option value="Cow">Cow</option>
                  <option value="Buffalo">Buffalo</option>
              </select>
          

              <select
              name="session"
              value={formData.session}
              onChange={handleChange}
              className="w-full p-3 border rounded"
              required
            >
              <option value="">Select Session</option>
              <option value="Morning">Morning</option>
              <option value="Evening">Evening</option>
            </select>
            
            <input
              type="number"
              name="rate"
              placeholder="30"
              value={formData.rate}
              onChange={handleChange}
              className="w-full p-3 border rounded"
              required
            />

            <button
              type="submit"
              className="rounded-md bg-blue-600 px-2.5 py-1 text-xs font-medium text-white shadow-xs transition hover:bg-blue-700"
            >
              Save Entry
            </button>

          </form>

        </div>

      </div>
    </div>
  );
}