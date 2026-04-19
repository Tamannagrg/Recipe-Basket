import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { FaArrowLeft } from "react-icons/fa";
import Sidebar from "./Sidebar";

function CustomModal({
  isOpen,
  title,
  message,
  type = "info",
  onClose,
  onConfirm,
  confirmText = "OK",
  cancelText = "Cancel",
  showCancel = false,
}) {
  if (!isOpen) return null;

  const titleColor =
    type === "error"
      ? "text-red-600"
      : type === "warning"
      ? "text-orange-600"
      : "text-gray-800";

  const confirmBtnClass =
    type === "error"
      ? "bg-red-600 hover:bg-red-700"
      : type === "warning"
      ? "bg-orange-500 hover:bg-orange-600"
      : "bg-green-600 hover:bg-green-700";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
      <div className="w-full max-w-md rounded-2xl bg-white shadow-2xl p-6 animate-[fadeIn_.2s_ease-out]">
        <h2 className={`text-xl font-bold mb-3 ${titleColor}`}>{title}</h2>
        <p className="text-gray-700 leading-6 mb-6">{message}</p>

        <div className="flex justify-end gap-3">
          {showCancel && (
            <button
              onClick={onClose}
              className="px-5 py-2.5 rounded-lg bg-gray-200 hover:bg-gray-300 text-gray-800"
            >
              {cancelText}
            </button>
          )}

          <button
            onClick={onConfirm || onClose}
            className={`px-5 py-2.5 rounded-lg text-white ${confirmBtnClass}`}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function AddSupplier({ setUser }) {
  const navigate = useNavigate();

  const [ingredients, setIngredients] = useState([]);
  const [brands, setBrands] = useState([]);

  const [supplierData, setSupplierData] = useState({
    supplier_name: "",
    phone: "",
    address: "",
  });

  const emptyPurchaseRow = {
    ingredient_name: "",
    unit: "",
    brand_name: "",
    weight: "",
    selling_price: "",
    purchase_date: "",
    quantity: "",
    purchase_price: "",
  };

  const [purchaseRows, setPurchaseRows] = useState([{ ...emptyPurchaseRow }]);
  const [pageLoading, setPageLoading] = useState(true);
  const [loading, setLoading] = useState(false);

  const [modal, setModal] = useState({
    isOpen: false,
    title: "",
    message: "",
    type: "info",
    showCancel: false,
    confirmText: "OK",
    cancelText: "Cancel",
    onConfirm: null,
  });

  useEffect(() => {
    fetchFormData();
  }, []);

  const fetchFormData = async () => {
    try {
      setPageLoading(true);
      const res = await axios.get(
        "http://localhost:8000/api/admin/purchase-form-data"
      );
      setIngredients(res.data.ingredients || []);
      setBrands(res.data.brands || []);
    } catch (err) {
      console.error("Error fetching form data:", err);
      openInfoModal("Error", "Failed to load form data.");
    } finally {
      setPageLoading(false);
    }
  };

  const openInfoModal = (title, message, type = "info") => {
    setModal({
      isOpen: true,
      title,
      message,
      type,
      showCancel: false,
      confirmText: "OK",
      cancelText: "Cancel",
      onConfirm: null,
    });
  };

  const openConfirmModal = ({ title, message, onConfirm }) => {
    setModal({
      isOpen: true,
      title,
      message,
      type: "warning",
      showCancel: true,
      confirmText: "Add Anyway",
      cancelText: "No",
      onConfirm,
    });
  };

  const closeModal = () => {
    setModal((prev) => ({
      ...prev,
      isOpen: false,
      onConfirm: null,
    }));
  };

  const handleSupplierChange = (e) => {
    const { name, value } = e.target;
    setSupplierData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handlePurchaseChange = (index, e) => {
    const { name, value } = e.target;

    setPurchaseRows((prev) =>
      prev.map((row, i) =>
        i === index
          ? {
              ...row,
              [name]: value,
            }
          : row
      )
    );
  };

  const addPurchaseRow = () => {
    setPurchaseRows((prev) => [...prev, { ...emptyPurchaseRow }]);
  };

  const removePurchaseRow = (index) => {
    setPurchaseRows((prev) => prev.filter((_, i) => i !== index));
  };

  const validateBeforeSubmit = () => {
    if (
      !supplierData.supplier_name.trim() ||
      !supplierData.phone.trim() ||
      !supplierData.address.trim()
    ) {
      openInfoModal(
        "Missing Supplier Details",
        "Please fill supplier name, phone, and address.",
        "error"
      );
      return false;
    }

    for (let i = 0; i < purchaseRows.length; i++) {
      const row = purchaseRows[i];

      if (
        !row.ingredient_name.trim() ||
        !row.unit.trim() ||
        !row.brand_name.trim() ||
        !row.weight.trim() ||
        row.selling_price === "" ||
        !row.purchase_date ||
        row.quantity === "" ||
        row.purchase_price === ""
      ) {
        openInfoModal(
          "Missing Purchase Details",
          `Please fill all fields in purchase row ${i + 1}.`,
          "error"
        );
        return false;
      }
    }

    return true;
  };

  const submitForm = async (forceAddSameName = false) => {
    try {
      setLoading(true);

      const payload = {
        supplier_name: supplierData.supplier_name,
        phone: supplierData.phone,
        address: supplierData.address,
        force_add_same_name: forceAddSameName,
        purchases: purchaseRows,
      };

      await axios.post("http://localhost:8000/api/suppliers/with-purchases", payload);

      openInfoModal(
        "Success",
        "Supplier and purchases added successfully.",
        "info"
      );

      setTimeout(() => {
        navigate("/admin/suppliers");
      }, 800);
    } catch (err) {
      console.error("Error saving supplier and purchases:", err);

      const status = err.response?.status;
      const data = err.response?.data;

      if (status === 409 && data?.type === "exact_duplicate") {
        openInfoModal("Duplicate Supplier", data.message, "error");
        return;
      }

      if (status === 409 && data?.type === "same_name_exists") {
        openConfirmModal({
          title: "Similar Supplier Found",
          message: data.message,
          onConfirm: async () => {
            closeModal();
            await submitForm(true);
          },
        });
        return;
      }

      openInfoModal(
        "Save Failed",
        data?.error || "Failed to add supplier and purchases.",
        "error"
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateBeforeSubmit()) return;

    await submitForm(false);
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

      <div className="ml-64 h-screen overflow-y-auto p-6 md:p-8">
      <div className="flex items-center gap-3 mb-6">
        <button
          type="button"
          onClick={() => navigate("/admin/suppliers")}
          className="p-2 rounded-full hover:bg-orange-100 text-gray-600 hover:text-orange-500 transition"
        >
          <FaArrowLeft className="text-base" />
        </button>

        <h1 className="text-2xl font-bold">Add Supplier</h1>
      </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Supplier Details */}
          <div className="bg-white rounded-xl shadow p-6">
            <h2 className="text-lg font-semibold mb-4">Supplier Details</h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block mb-2 font-medium">Supplier Name</label>
                <input
                  type="text"
                  name="supplier_name"
                  value={supplierData.supplier_name}
                  onChange={handleSupplierChange}
                  className="border rounded-lg px-4 py-2 w-full"
                  required
                />
              </div>

              <div>
                <label className="block mb-2 font-medium">Phone</label>
                <input
                  type="text"
                  name="phone"
                  value={supplierData.phone}
                  onChange={handleSupplierChange}
                  className="border rounded-lg px-4 py-2 w-full"
                  required
                />
              </div>

              <div>
                <label className="block mb-2 font-medium">Address</label>
                <input
                  type="text"
                  name="address"
                  value={supplierData.address}
                  onChange={handleSupplierChange}
                  className="border rounded-lg px-4 py-2 w-full"
                  required
                />
              </div>
            </div>
          </div>

          {/* Purchase Rows */}
          <div className="space-y-5">
            {purchaseRows.map((row, index) => (
              <div key={index} className="bg-white rounded-xl shadow p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-semibold">
                    Purchase {index + 1}
                  </h2>

                  {purchaseRows.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removePurchaseRow(index)}
                      className="bg-red-100 hover:bg-red-200 text-red-600 px-4 py-2 rounded-lg"
                    >
                      Remove
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block mb-2 font-medium">
                      Ingredient Name
                    </label>
                    <input
                      list={`ingredient-options-${index}`}
                      name="ingredient_name"
                      value={row.ingredient_name}
                      onChange={(e) => handlePurchaseChange(index, e)}
                      className="border rounded-lg px-4 py-2 w-full"
                      required
                    />
                    <datalist id={`ingredient-options-${index}`}>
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
                      value={row.unit}
                      onChange={(e) => handlePurchaseChange(index, e)}
                      className="border rounded-lg px-4 py-2 w-full"
                      required
                    />
                  </div>

                  <div>
                    <label className="block mb-2 font-medium">Brand Name</label>
                    <input
                      list={`brand-options-${index}`}
                      name="brand_name"
                      value={row.brand_name}
                      onChange={(e) => handlePurchaseChange(index, e)}
                      className="border rounded-lg px-4 py-2 w-full"
                      required
                    />
                    <datalist id={`brand-options-${index}`}>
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
                      value={row.weight}
                      onChange={(e) => handlePurchaseChange(index, e)}
                      className="border rounded-lg px-4 py-2 w-full"
                      required
                    />
                  </div>

                  <div>
                    <label className="block mb-2 font-medium">
                      Selling Price
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      name="selling_price"
                      value={row.selling_price}
                      onChange={(e) => handlePurchaseChange(index, e)}
                      className="border rounded-lg px-4 py-2 w-full"
                      required
                    />
                  </div>

                  <div>
                    <label className="block mb-2 font-medium">
                      Purchase Date
                    </label>
                    <input
                      type="date"
                      name="purchase_date"
                      value={row.purchase_date}
                      onChange={(e) => handlePurchaseChange(index, e)}
                      className="border rounded-lg px-4 py-2 w-full"
                      required
                    />
                  </div>

                  <div>
                    <label className="block mb-2 font-medium">
                      Quantity Purchased
                    </label>
                    <input
                      type="number"
                      name="quantity"
                      value={row.quantity}
                      onChange={(e) => handlePurchaseChange(index, e)}
                      className="border rounded-lg px-4 py-2 w-full"
                      required
                    />
                  </div>

                  <div>
                    <label className="block mb-2 font-medium">
                      Purchase Price
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      name="purchase_price"
                      value={row.purchase_price}
                      onChange={(e) => handlePurchaseChange(index, e)}
                      className="border rounded-lg px-4 py-2 w-full"
                      required
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div>
            <button
              type="button"
              onClick={addPurchaseRow}
              className="bg-orange-100 hover:bg-orange-200 text-orange-700 px-5 py-2.5 rounded-lg"
            >
              + Add Another Purchase
            </button>
          </div>

          <div className="flex gap-3 pb-10">
            <button
              type="submit"
              disabled={loading}
              className="bg-blue-400 hover:bg-blue-500 text-white px-6 py-3 rounded-lg"
            >
              {loading ? "Saving..." : "Save Supplier & Purchases"}
            </button>

            <button
              type="button"
              onClick={() => navigate("/admin/suppliers")}
              className="bg-gray-300 hover:bg-gray-400 text-gray-800 px-6 py-3 rounded-lg"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>

      <CustomModal
        isOpen={modal.isOpen}
        title={modal.title}
        message={modal.message}
        type={modal.type}
        onClose={closeModal}
        onConfirm={modal.onConfirm}
        confirmText={modal.confirmText}
        cancelText={modal.cancelText}
        showCancel={modal.showCancel}
      />
    </div>
  );
}