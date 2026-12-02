"use client";

import { useEffect, useState } from "react";
import { Sidebar } from "../../components/AppComponents";
import { useAppSettings } from "../../utils/settings";

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL || "https://milkdb.onrender.com";

export default function Customers() {
  const { delete_enabled: deleteEnabled } = useAppSettings();
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusUpdating, setStatusUpdating] = useState(null);

  // ===== ADD CUSTOMER MODAL =====
  const [showAddCustomer, setShowAddCustomer] = useState(false);

  const [newCustomer, setNewCustomer] = useState({
    customer_no: "",
    name: "",
    phone: "",
    address: "",
    milk_type: "",
    price_per_liter: ""
  });

  // ================= FETCH CUSTOMERS =================
  const fetchCustomers = async () => {
    try {
      setLoading(true);

      const token = localStorage.getItem("token");

      const response = await fetch(`${API_BASE}/customers`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        }
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Failed to fetch customers");
      }

      setCustomers(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // ================= ADD CUSTOMER =================
  const handleChange = (e) => {
    setNewCustomer({
      ...newCustomer,
      [e.target.name]: e.target.value
    });
  };

  const handleAddCustomer = async () => {
    try {
      const token = localStorage.getItem("token");

      const response = await fetch(`${API_BASE}/customer`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(newCustomer)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Failed to add customer");
      }

      alert("Customer added successfully");

      setNewCustomer({
        customer_no: "",
        name: "",
        phone: "",
        address: "",
        milk_type: "",
        price_per_liter: ""
      });

      setShowAddCustomer(false);

      fetchCustomers();
    } catch (err) {
      alert(err.message);
    }
  };

  // ================= DELETE CUSTOMER =================
  const handleDelete = async (id) => {
    const confirmDelete = confirm("Are you sure to delete this customer?");
    if (!confirmDelete) return;

    try {
      const token = localStorage.getItem("token");

      const response = await fetch(
        `${API_BASE}/customer/${id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          typeof data.detail === "string"
            ? data.detail
            : JSON.stringify(data.detail)
        );
      }

      alert("Customer deleted successfully");
      fetchCustomers();
    } catch (err) {
      alert(err.message);
    }
  };

  // ================= EDIT CUSTOMER =================
  const handleEdit = async (customer) => {
    const newName = prompt("Enter new customer name", customer.name);
    const newPhone = prompt("Enter new customer phone", customer.phone);
    const newcustomer_no = prompt("Enter new customer no", customer.customer_no);
    const newaddress = prompt("Enter new customer address", customer.address);

    if (!newName) return;

    try {
      const token = localStorage.getItem("token");

      const response = await fetch(
        `${API_BASE}/customer/${customer.id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            customer_no: newcustomer_no,
            name: newName,
            phone: newPhone,
            address: newaddress,
            milk_type: customer.milk_type,
            price_per_liter: customer.price_per_liter,
            status: customer.status ?? (customer.is_active ? "active" : "inactive")
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Update failed");
      }

      alert("Customer updated successfully");
      fetchCustomers();
    } catch (err) {
      alert(err.message);
    }
  };

  // ================= TOGGLE STATUS =================
  const handleToggleStatus = async (customer) => {
    const token = localStorage.getItem("token");
    const currentStatus =
      customer.status?.toString().toLowerCase() === "active" ||
      customer.is_active === true;
    const updatedStatus = currentStatus ? "inactive" : "active";

    setStatusUpdating(customer.id);

    try {
      const response = await fetch(
        `${API_BASE}/customer/${customer.id}/status`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            customer_no: customer.customer_no,
            name: customer.name,
            phone: customer.phone,
            address: customer.address,
            milk_type: customer.milk_type,
            price_per_liter: customer.price_per_liter,
            status: updatedStatus,
            is_active: updatedStatus === "active"
          })
        }
      );

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.detail || "Failed to update status");
      }

      fetchCustomers();
    } catch (err) {
      alert(err.message);
    } finally {
      setStatusUpdating(null);
    }
  };

  // ================= LOAD DATA =================
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchCustomers();
  }, []);

  // ================= FILTER =================
  const filteredCustomers = customers.filter(
    (c) =>
      c.name?.toLowerCase().includes(search.toLowerCase()) ||
      c.phone?.includes(search)
  );

  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-gray-100 w-full">

      {/* Sidebar */}
      <Sidebar />

      {/* Main Content */}
      <div className="p-4 sm:p-6 md:p-10 flex-1 w-full min-w-0">

        <h1 className="text-2xl sm:text-3xl font-bold mb-4 sm:mb-5 text-slate-900">
          Customer Management
        </h1>

        {/* SEARCH + ADD BUTTON */}
        <div className="mb-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-3 sm:p-4 shadow-sm">

          <input
            type="text"
            placeholder="Search customers..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full sm:w-72 md:w-80 rounded-lg border border-slate-300 bg-slate-50 px-4 py-2.5 text-sm text-slate-700 outline-none transition focus:border-slate-400 focus:bg-white"
          />

          <button
            onClick={() => setShowAddCustomer(true)}
            className="inline-flex items-center justify-center rounded-md bg-blue-600 px-3 py-2 sm:py-1 text-xs font-medium text-white shadow-xs transition hover:bg-blue-700 self-start sm:self-auto shrink-0"
          >
            + Add Customer
          </button>

        </div>

        {/* ERROR */}
        {error && (
          <div className="bg-red-100 text-red-600 p-3 rounded mb-4">
            {error}
          </div>
        )}

        {/* LOADING */}
        {loading ? (
          <div className="p-5">Loading customers...</div>
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">

            <table className="w-full border-collapse text-sm">

              <thead>
                <tr className="bg-slate-50 text-left">
                  <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-600">Cus.No</th>
                  <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-600">Name</th>
                  <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-600">Phone</th>
                  <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-600">Address</th>
                  <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-600">Status</th>
                  <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-600">Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredCustomers.length > 0 ? (
                  filteredCustomers.map((customer) => (
                    <tr
                      key={customer.id}
                      className="border-t border-slate-100 even:bg-slate-50/60 hover:bg-slate-100/70 transition-colors"
                    >
                      <td className="px-4 py-3 text-slate-700">{customer.customer_no}</td>
                      <td className="px-4 py-3 font-medium text-slate-900">{customer.name}</td>
                      <td className="px-4 py-3 text-slate-700">{customer.phone}</td>
                      <td className="px-4 py-3 text-slate-700">{customer.address}</td>
                      <td className="px-4 py-3">
                        <div className="flex flex-col gap-2">
                          <span
                            className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${customer.status?.toString().toLowerCase() === "active" ||
                              customer.is_active === true
                              ? "bg-green-100 text-green-700"
                              : "bg-red-100 text-red-700"
                              }`}
                          >
                            {customer.status
                              ? customer.status
                              : customer.is_active === true
                                ? "Active"
                                : "Inactive"}
                          </span>

                          <button
                            onClick={() => handleToggleStatus(customer)}
                            disabled={statusUpdating === customer.id}
                            className={`inline-flex w-fit items-center rounded-md px-2.5 py-1 text-xs font-medium transition disabled:cursor-not-allowed disabled:opacity-50 ${
                              customer.status?.toString().toLowerCase() === "active" ||
                              customer.is_active === true
                                ? "border border-red-200 bg-red-100 text-red-700 hover:bg-red-200"
                                : "bg-blue-600 text-white shadow-xs hover:bg-blue-700"
                            }`}
                          >
                            {statusUpdating === customer.id
                              ? "Updating..."
                              : customer.status?.toString().toLowerCase() === "active" ||
                                customer.is_active === true
                                ? "Deactivate"
                                : "Activate"}
                          </button>
                        </div>
                      </td>


                      <td className="px-4 py-3">
                        <div className="flex flex-wrap gap-2">
                          <button
                            onClick={() => handleEdit(customer)}
                            className="inline-flex items-center justify-center rounded-md bg-blue-600 px-2.5 py-1 text-xs font-medium text-white shadow-xs transition hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-1"
                          >
                            Edit
                          </button>

                          <button
                            onClick={() => handleDelete(customer.id)}
                            disabled={!deleteEnabled}
                            title={
                              deleteEnabled
                                ? "Delete customer"
                                : "Enable Delete Button in Settings first"
                            }
                            className="inline-flex items-center justify-center rounded-md bg-red-600 px-2.5 py-1 text-xs font-medium text-white shadow-xs transition hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-1 disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:bg-red-600"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan="6"
                      className="px-5 py-8 text-center text-slate-500"
                    >
                      No customers found
                    </td>
                  </tr>
                )}
              </tbody>

            </table>

          </div>
        )}
      </div>

      {/* ================= ADD CUSTOMER MODAL ================= */}
      {showAddCustomer && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">

          <div className="bg-white p-5 sm:p-6 rounded-xl w-full max-w-md max-h-[90vh] overflow-y-auto shadow-xl">

            <h2 className="text-xl font-bold mb-4">
              Add Customer
            </h2>

            <input
              name="customer_no"
              placeholder="customer_no"
              value={newCustomer.customer_no}
              onChange={handleChange}
              className="w-full mb-2 p-2 border rounded"
            />

            <input
              name="name"
              placeholder="Name"
              value={newCustomer.name}
              onChange={handleChange}
              className="w-full mb-2 p-2 border rounded"
            />

            <input
              name="phone"
              placeholder="Phone"
              value={newCustomer.phone}
              onChange={handleChange}
              className="w-full mb-2 p-2 border rounded"
            />

            <input
              name="address"
              placeholder="Address"
              value={newCustomer.address}
              onChange={handleChange}
              className="w-full mb-2 p-2 border rounded"
            />

            <input
              name="milk_type"
              placeholder="Milk Type"
              value={newCustomer.milk_type}
              onChange={handleChange}
              className="w-full mb-2 p-2 border rounded"
            />

            <input
              name="price_per_liter"
              placeholder="Price per liter"
              value={newCustomer.price_per_liter}
              onChange={handleChange}
              className="w-full mb-4 p-2 border rounded"
            />

            <div className="flex justify-end gap-2">

              <button
                onClick={() => setShowAddCustomer(false)}
                className="rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 transition hover:bg-slate-100"
              >
                Cancel
              </button>

              <button
                onClick={handleAddCustomer}
                className="rounded-md bg-blue-600 px-2.5 py-1 text-xs font-medium text-white shadow-xs transition hover:bg-blue-700"
              >
                Save
              </button>

            </div>

          </div>
        </div>
      )}

    </div>
  );
}