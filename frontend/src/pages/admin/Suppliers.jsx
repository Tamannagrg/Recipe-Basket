import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import Sidebar from "./Sidebar";

export default function Suppliers({ setUser }) {
  const navigate = useNavigate();
  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSuppliers();
  }, []);

  const fetchSuppliers = async () => {
    try {
      setLoading(true);
      const res = await axios.get("http://localhost:8000/api/suppliers");
      setSuppliers(res.data || []);
    } catch (err) {
      console.error("Error fetching suppliers:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-orange-50">
      <Sidebar setUser={setUser} />

      <div className="ml-64 p-6 md:p-8">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold">Suppliers</h1>

          <button
            onClick={() => navigate("/admin/suppliers/add")}
            className="bg-orange-500 hover:bg-orange-600 text-white px-5 py-2.5 rounded-lg"
          >
            Add New Supplier
          </button>
        </div>

        <div className="bg-white rounded-xl shadow overflow-hidden">
          {loading ? (
            <p className="p-6">Loading suppliers...</p>
          ) : suppliers.length === 0 ? (
            <p className="p-6">No suppliers found.</p>
          ) : (
            <table className="w-full text-left">
              <thead className="bg-orange-100">
                <tr>
                  <th className="px-6 py-3">ID</th>
                  <th className="px-6 py-3">Supplier Name</th>
                  <th className="px-6 py-3">Phone</th>
                  <th className="px-6 py-3">Address</th>
                </tr>
              </thead>
              <tbody>
                {suppliers.map((supplier) => (
                  <tr key={supplier.supplier_id} className="border-t">
                    <td className="px-6 py-4">{supplier.supplier_id}</td>
                    <td className="px-6 py-4">{supplier.supplier_name}</td>
                    <td className="px-6 py-4">{supplier.phone}</td>
                    <td className="px-6 py-4">{supplier.address}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}