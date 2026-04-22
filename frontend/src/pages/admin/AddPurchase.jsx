import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { FaArrowLeft } from "react-icons/fa";
import Sidebar from "./Sidebar";

function CustomModal({ isOpen, message, onClose, type = "info" }) {
  if (!isOpen) return null;

  const titleColor =
    type === "error" ? "text-red-600" : "text-green-600";

  const buttonColor =
    type === "error"
      ? "bg-red-500 hover:bg-red-600"
      : "bg-green-500 hover:bg-green-600";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="bg-white rounded-xl shadow-xl p-6 w-[90%] max-w-md">
        <h2 className={`text-xl font-bold mb-3 ${titleColor}`}>
          {type === "error" ? "Error" : "Success"}
        </h2>

        <p className="text-gray-700 mb-6">{message}</p>

        <div className="flex justify-end">
          <button
            onClick={onClose}
            className={`${buttonColor} text-white px-5 py-2 rounded-lg transition`}
          >
            OK
          </button>
        </div>
      </div>
    </div>
  );
}

export default function AddPurchase({ setUser }) {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    ingredient_name: "",
    unit: "",
    brand_name: "",
    weight: "",
    selling_price: "",
    supplier_mode: "existing",
    supplier_id: "",
    supplier_name: "",
    phone: "",
    address: "",
    purchase_date: "",
    quantity: "",
    purchase_price: "",
  });

  const [ingredients, setIngredients] = useState([]);
  const [brands, setBrands] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [pageLoading, setPageLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [modalMessage, setModalMessage] = useState("");
  const [modalType, setModalType] = useState("info");

  useEffect(() => {
    fetchFormData();
  }, []);

  const fetchFormData = async () => {
    try {
      setPageLoading(true);
      const res = await axios.get("http://localhost:8000/api/admin/purchase-form-data");
      setIngredients(res.data.ingredients || []);
      setBrands(res.data.brands || []);
      setSuppliers(res.data.suppliers || []);
    } catch (err) {
      console.error("Error fetching purchase form data:", err);
    } finally {
      setPageLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => {
      if (name === "supplier_mode") {
        if (value === "existing") {
          return {
            ...prev,
            supplier_mode: value,
            supplier_name: "",
            phone: "",
            address: "",
          };
        }

        return {
          ...prev,
          supplier_mode: value,
          supplier_id: "",
        };
      }

      return {
        ...prev,
        [name]: value,
      };
    });
  };

  const handleModalClose = () => {
    setModalOpen(false);

    if (modalType === "success") {
      navigate("/admin/purchases");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);

      const payload = {
        ingredient_name: formData.ingredient_name,
        unit: formData.unit,
        brand_name: formData.brand_name,
        weight: formData.weight,
        selling_price: formData.selling_price,
        supplier_mode: formData.supplier_mode,
        supplier_id: formData.supplier_id || "",
        supplier_name: formData.supplier_name,
        phone: formData.phone,
        address: formData.address,
        purchase_date: formData.purchase_date,
        quantity: formData.quantity,
        purchase_price: formData.purchase_price,
      };

      const res = await axios.post(
        "http://localhost:8000/api/admin/purchases",
        payload
      );

      console.log("Success response:", res.data);

      setModalMessage("Purchase added successfully");
      setModalType("success");
      setModalOpen(true);
    } catch (err) {
      console.error("Error adding purchase:", err);
      console.log("Submitted formData:", formData);
      console.log("Backend response data:", err.response?.data);
      console.log("Backend response status:", err.response?.status);

      setModalMessage(
        err.response?.data?.error ||
          err.response?.data?.message ||
          "Failed to add purchase"
      );
      setModalType("error");
      setModalOpen(true);
    } finally {
      setLoading(false);
    }
  };

  if (pageLoading) {
    return (
      <div className="flex min-h-screen bg-orange-50">
        <Sidebar setUser={setUser} />
        <div className="flex-1 p-8">Loading form...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-orange-50">
      <Sidebar setUser={setUser} />

      <div className="ml-64 h-screen overflow-y-auto p-6 md:p-8 p-8">
        <div className="flex items-center gap-3 mb-6">
          <button
            type="button"
            onClick={() => navigate("/admin/purchases")}
            className="p-2 rounded-full hover:bg-orange-100 text-gray-600 hover:text-orange-500 transition"
          >
            <FaArrowLeft className="text-base" />
          </button>

          <h1 className="text-2xl font-bold">Add Purchase</h1>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          <div className="bg-white rounded-xl shadow p-6 grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block mb-2 font-medium">Ingredient Name</label>
              <input
                list="ingredient-options"
                name="ingredient_name"
                value={formData.ingredient_name}
                onChange={handleChange}
                className="border rounded-lg px-4 py-2 w-full"
                required
              />
              <datalist id="ingredient-options">
                {ingredients.map((ingredient) => (
                  <option
                    key={ingredient.ingredient_id}
                    value={ingredient.ingredient_name}
                  />
                ))}
              </datalist>
            </div>

            <div>
              <label className="block mb-2 font-medium">Unit</label>
              <input
                type="text"
                name="unit"
                value={formData.unit}
                onChange={handleChange}
                className="border rounded-lg px-4 py-2 w-full"
                required
              />
            </div>

            <div>
              <label className="block mb-2 font-medium">Brand Name</label>
              <input
                list="brand-options"
                name="brand_name"
                value={formData.brand_name}
                onChange={handleChange}
                className="border rounded-lg px-4 py-2 w-full"
                required
              />
              <datalist id="brand-options">
                {brands.map((brand) => (
                  <option key={brand.brand_id} value={brand.brand_name} />
                ))}
              </datalist>
            </div>

            <div>
              <label className="block mb-2 font-medium">Weight</label>
              <input
                type="text"
                name="weight"
                placeholder="e.g. 500g, 1kg, 1L"
                value={formData.weight}
                onChange={handleChange}
                className="border rounded-lg px-4 py-2 w-full"
                required
              />
            </div>

            <div>
              <label className="block mb-2 font-medium">Selling Price</label>
              <input
                type="number"
                step="0.01"
                name="selling_price"
                value={formData.selling_price}
                onChange={handleChange}
                className="border rounded-lg px-4 py-2 w-full"
                required
              />
            </div>

            <div>
              <label className="block mb-2 font-medium">Purchase Date</label>
              <input
                type="date"
                name="purchase_date"
                value={formData.purchase_date}
                onChange={handleChange}
                className="border rounded-lg px-4 py-2 w-full"
                required
              />
            </div>

            <div>
              <label className="block mb-2 font-medium">Quantity Purchased</label>
              <input
                type="number"
                name="quantity"
                value={formData.quantity}
                onChange={handleChange}
                className="border rounded-lg px-4 py-2 w-full"
                required
              />
            </div>

            <div>
              <label className="block mb-2 font-medium">Purchase Price</label>
              <input
                type="number"
                step="0.01"
                name="purchase_price"
                value={formData.purchase_price}
                onChange={handleChange}
                className="border rounded-lg px-4 py-2 w-full"
                required
              />
            </div>
          </div>

          <div className="bg-white rounded-xl shadow p-6">
            <h2 className="text-lg font-semibold mb-4">Supplier</h2>

            <div className="flex gap-6 mb-4">
              <label className="flex items-center gap-2">
                <input
                  type="radio"
                  name="supplier_mode"
                  value="existing"
                  checked={formData.supplier_mode === "existing"}
                  onChange={handleChange}
                />
                Existing Supplier
              </label>

              <label className="flex items-center gap-2">
                <input
                  type="radio"
                  name="supplier_mode"
                  value="new"
                  checked={formData.supplier_mode === "new"}
                  onChange={handleChange}
                />
                New Supplier
              </label>
            </div>

            {formData.supplier_mode === "existing" ? (
              <select
                name="supplier_id"
                value={formData.supplier_id}
                onChange={handleChange}
                className="border rounded-lg px-4 py-2 w-full md:w-1/2"
                required
              >
                <option value="">Select Supplier</option>
                {suppliers.map((supplier) => (
                  <option
                    key={supplier.supplier_id}
                    value={supplier.supplier_id}
                  >
                    {supplier.supplier_name}
                  </option>
                ))}
              </select>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <input
                  type="text"
                  name="supplier_name"
                  placeholder="Supplier Name"
                  value={formData.supplier_name}
                  onChange={handleChange}
                  className="border rounded-lg px-4 py-2"
                  required
                />
                <input
                  type="text"
                  name="phone"
                  placeholder="Phone"
                  value={formData.phone}
                  onChange={handleChange}
                  className="border rounded-lg px-4 py-2"
                  required
                />
                <input
                  type="text"
                  name="address"
                  placeholder="Address"
                  value={formData.address}
                  onChange={handleChange}
                  className="border rounded-lg px-4 py-2"
                  required
                />
              </div>
            )}
          </div>

          <div className="flex gap-3">
            <button
              type="submit"
              disabled={loading}
              className="bg-blue-400 text-white px-6 py-3 rounded-lg"
            >
              {loading ? "Saving..." : "Save Purchase"}
            </button>

            <button
              type="button"
              onClick={() => navigate("/admin/purchases")}
              className="bg-gray-300 text-gray-800 px-6 py-3 rounded-lg"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>

      <CustomModal
        isOpen={modalOpen}
        message={modalMessage}
        onClose={handleModalClose}
        type={modalType}
      />
    </div>
  );
}