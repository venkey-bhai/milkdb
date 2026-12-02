'use client';

export const dynamic = 'force-dynamic';

import { Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { PrintableCompanyHeader } from '../../components/AppComponents';
import { useAppSettings } from '../../utils/settings';

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL || 'https://milkdb.onrender.com';

function EditBillPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const id = searchParams.get('id');
  const companySettings = useAppSettings();

  const [formData, setFormData] = useState({
    customer_name: '',
    bill_date: '',
    rate_perliter: '',
    session: '',
    items: [],
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchBill = async () => {
      try {
        console.log('ID from searchParams:', id);

        if (!id) {
          console.log('No ID found in URL');
          setLoading(false);
          setError('No bill ID provided');
          return;
        }

        console.log('Fetching bill with ID:', id);
        const res = await fetch(`${API_BASE}/sales/bill/${id}`);
        const data = await res.json();

        console.log('API Response:', data);

        const bill = data.data;

        setFormData({
          customer_name: bill.customer_name || '',
          bill_date: bill.bill_date || '',
          rate_perliter: bill.rate_perliter || 0,
          session: bill.session || '',
          items: bill.items || [],
        });

        setLoading(false);
        setError(null);
      } catch (err) {
        console.error('Error fetching bill:', err);
        setError(err.message);
        setLoading(false);
      }
    };

    fetchBill();
  }, [id]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleItemChange = (index, field, value) => {
    const updated = [...formData.items];
    updated[index][field] = value;
    setFormData({ ...formData, items: updated });
  };

  const addItem = () => {
    setFormData({
      ...formData,
      items: [...formData.items, { product_name: '', quantity: 0, rate: 0 }],
    });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);

    try {
      const res = await fetch(`${API_BASE}/sales/bill/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      const data = await res.json();
      console.log(JSON.stringify(formData, null, 2));

      if (data.success) {
        alert('Bill updated successfully');
        router.push('/sales');
      } else {
        alert('Update failed');
      }
    } catch (err) {
      console.log(err);
    }

    setSaving(false);
  };

  const handlePrint = () => {
    window.print();
  };

  if (loading) return <p className="p-5">Loading...</p>;
  if (error) return <p className="p-5 text-red-600">Error: {error}</p>;

  return (
    <div className="min-h-screen bg-slate-100 py-4 sm:py-8 px-3 sm:px-4">
      <div
        id="invoice"
        className="max-w-4xl mx-auto bg-white shadow border p-4 sm:p-8 rounded-xl print:shadow-none print:border-none"
      >
        <div className="no-print mb-6 sm:mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold text-blue-600">Edit Bill</h1>
          <p className="text-gray-500 text-sm">Update customer billing details</p>
        </div>

        <form onSubmit={handleSave}>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6 mb-6 sm:mb-8 print:grid-cols-2">
            <div>
              <label className="block text-sm font-semibold mb-2 no-print">
                Customer Name
              </label>

              <input
                name="customer_name"
                value={formData.customer_name}
                onChange={handleChange}
                className="w-full border px-3 py-2 rounded no-print"
              />

              <p className="hidden print:block font-semibold">
                Customer: {formData.customer_name}
              </p>
            </div>

            <div>
              <label className="block text-sm font-semibold mb-2 no-print">
                Bill Date
              </label>

              <input
                type="date"
                name="bill_date"
                value={formData.bill_date}
                onChange={handleChange}
                className="w-full border px-3 py-2 rounded no-print"
              />

              <p className="hidden print:block">Date: {formData.bill_date}</p>
            </div>

            <div>
              <label className="block text-sm font-semibold mb-2 no-print">
                Session
              </label>

              <select
                name="session"
                value={formData.session}
                onChange={handleChange}
                className="w-full border px-3 py-2 rounded no-print"
              >
                <option>Morning</option>
                <option>Evening</option>
              </select>

              <p className="hidden print:block">Session: {formData.session}</p>
            </div>
          </div>

          <PrintableCompanyHeader
            companySettings={companySettings}
            title="SALES INVOICE"
            largeTitle
          />

          <div className="overflow-x-auto w-full">
            <table className="w-full border-collapse border min-w-[400px]">
              <thead>
                <tr className="bg-gray-100">
                  <th className="border p-2">Product</th>
                  <th className="border p-2">Qty</th>
                  <th className="border p-2">Rate</th>
                  <th className="border p-2">Amount</th>
                </tr>
              </thead>

              <tbody>
                {formData.items.map((item, index) => (
                  <tr key={index}>
                    <td className="border p-2">
                      <input
                        value={item.product_name}
                        onChange={(e) => handleItemChange(index, 'product_name', e.target.value)}
                        className="w-full print:hidden"
                      />

                      <div className="hidden print:block">{item.product_name}</div>
                    </td>

                    <td className="border p-2">
                      <input
                        type="number"
                        value={item.quantity}
                        onChange={(e) => handleItemChange(index, 'quantity', e.target.value)}
                        className="w-full print:hidden"
                      />

                      <div className="hidden print:block">{item.quantity}</div>
                    </td>

                    <td className="border p-2">
                      <input
                        type="number"
                        value={item.rate}
                        onChange={(e) => handleItemChange(index, 'rate', e.target.value)}
                        className="w-full print:hidden"
                      />

                      <div className="hidden print:block">₹{item.rate}</div>
                    </td>

                    <td className="border p-2">
                      ₹{Number(item.quantity || 0) * Number(item.rate || 0)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="text-right mt-4 font-bold text-lg">
            Total: ₹
            {formData.items.reduce((sum, item) => sum + item.quantity * item.rate, 0)}
          </div>

          <div className="flex gap-3 mt-8 no-print">
            <button
              type="submit"
              onClick={handleSave}
              className="rounded-md bg-blue-600 px-2.5 py-1 text-xs font-medium text-white shadow-xs transition hover:bg-blue-700"
            >
              {saving ? 'Saving...' : 'Save'}
            </button>

            <button
              type="button"
              onClick={handlePrint}
              className="rounded-md bg-blue-600 px-2.5 py-1 text-xs font-medium text-white shadow-xs transition hover:bg-blue-700"
            >
              Print
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function EditBillPage() {
  return (
    <Suspense fallback={<p className="p-5">Loading...</p>}>
      <EditBillPageContent />
    </Suspense>
  );
}

