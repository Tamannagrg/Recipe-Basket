import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

function CustomModal({ isOpen, message, onClose, type = "info" }) {
  if (!isOpen) return null;

  const titleColor =
    type === "error" ? "text-red-600" : "text-green-600";

  const buttonColor =
    type === "error"
      ? "bg-red-500 hover:bg-red-600"
      : "bg-green-500 hover:bg-green-600";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
      <div className="bg-white rounded-xl shadow-xl p-6 w-full max-w-md">
        <h2 className={`text-xl font-bold mb-3 ${titleColor}`}>
          {type === "error" ? "Error" : "Success"}
        </h2>

        <p className="text-gray-700 mb-6">{message}</p>

        <div className="flex justify-end">
          <button
            onClick={onClose}
            className={`${buttonColor} text-white px-5 py-2 rounded-lg`}
          >
            OK
          </button>
        </div>
      </div>
    </div>
  );
}

export default function Checkout({ user, setUser }) {
  const navigate = useNavigate();

  const [cartId, setCartId] = useState(null);
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [excludedItems, setExcludedItems] = useState([]);

  const [esewaFields, setEsewaFields] = useState(null);

  const [formData, setFormData] = useState({
    full_name: user?.full_name || "",
    phone: "",
    address: "",
    city: "",
    landmark: "",
    delivery_note: "",
    payment_method: "COD",
  });

  const [errors, setErrors] = useState({});

  const [modal, setModal] = useState({
    open: false,
    message: "",
    type: "info",
  });

  const deliveryCharge = 100;

  useEffect(() => {
    if (!user) {
      navigate("/login");
      return;
    }

    fetchCheckoutData();
  }, [user]);

  useEffect(() => {
    if (esewaFields) {
      document.getElementById("esewa-form").submit();
    }
  }, [esewaFields]);

  const openModal = (message, type = "info") => {
    setModal({ open: true, message, type });
  };

  const closeModal = () => {
    setModal({ open: false, message: "", type: "info" });
  };

  const fetchCheckoutData = async () => {
    try {
      setLoading(true);

      const cartRes = await axios.post("http://localhost:8000/api/cart", {
        user_id: user.user_id,
      });

      const cid = Number(cartRes.data.cart_id);
      setCartId(cid);

      const res = await axios.get(`http://localhost:8000/api/cart/${cid}`);

      const allItems = res.data.items || [];

      const validItems = allItems.filter(
        (item) =>
          item.is_active &&
          item.quantity > 0 &&
          Number(item.stock) > 0 &&
          Number(item.quantity) <= Number(item.stock)
      );

      const removed = allItems.filter(
        (item) =>
          item.is_active &&
          item.quantity > 0 &&
          (Number(item.stock) <= 0 || Number(item.quantity) > Number(item.stock))
      );

      setCartItems(validItems);
      setExcludedItems(removed);

      if (validItems.length === 0) {
        openModal("No items in your cart are currently in stock.", "error");
        navigate("/cart");
        return;
      }
    } catch (error) {
      console.error("Error loading checkout data:", error);
      openModal("Failed to load checkout page.", "error");
      navigate("/cart");
    } finally {
      setLoading(false);
    }
  };

  const subtotal = cartItems.reduce((sum, item) => {
    return sum + Number(item.price) * Number(item.quantity);
  }, 0);

  const totalAmount = subtotal + deliveryCharge;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    setErrors((prev) => ({
      ...prev,
      [name]: "",
    }));
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.full_name.trim()) {
      newErrors.full_name = "Full name is required";
    }

    if (!formData.phone.trim()) {
      newErrors.phone = "Phone number is required";
    }

    if (!formData.address.trim()) {
      newErrors.address = "Delivery address is required";
    }

    if (!formData.city.trim()) {
      newErrors.city = "City is required";
    }

    if (cartItems.length === 0) {
      openModal("Your cart is empty.", "error");
      return false;
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handlePlaceOrder = async () => {
    if (!validateForm()) return;

    try {
      setSubmitting(true);

      const payload = {
        user_id: user.user_id,
        full_name: formData.full_name,
        phone: formData.phone,
        address: formData.address,
        city: formData.city,
        landmark: formData.landmark,
        delivery_note: formData.delivery_note,
        payment_method: "COD",
      };

      const res = await axios.post("http://localhost:8000/api/orders", payload);

      setCartItems([]);
      setExcludedItems([]);

      navigate("/order-success", {
        state: {
          order_id: res.data.order_id,
          total_amount: res.data.total_amount,
          payment_status: res.data.payment_status,
          payment_method: res.data.payment_method,
          order_status: res.data.order_status,
        },
      });
    } catch (error) {
      console.error("Error placing order:", error);
      openModal(
        error.response?.data?.error || "Failed to place order",
        "error"
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleEsewa = async () => {
    if (!validateForm()) return;

    try {
      setSubmitting(true);

      const payload = {
        user_id: user.user_id,
        full_name: formData.full_name,
        phone: formData.phone,
        address: formData.address,
        city: formData.city,
        landmark: formData.landmark,
        delivery_note: formData.delivery_note,
        payment_method: "eSewa",
      };

      const orderRes = await axios.post("http://localhost:8000/api/orders", payload);

      const { order_id } = orderRes.data;

      const esewaRes = await axios.post(
        "http://localhost:8000/api/esewa/initiate",
        { order_id, user_id: user.user_id }
      );

      setEsewaFields(esewaRes.data);
    } catch (error) {
      console.error("ESewa error:", error);
      openModal(
        error.response?.data?.error || "Failed to initiate eSewa payment",
        "error"
      );
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <>
        <Navbar user={user} setUser={setUser} />
        <div className="min-h-screen bg-gray-50">
          <div className="max-w-6xl mx-auto px-6 py-16">
            <p className="text-lg text-gray-600">Loading checkout...</p>
          </div>
        </div>
        <Footer />

        <CustomModal
          isOpen={modal.open}
          message={modal.message}
          type={modal.type}
          onClose={closeModal}
        />
      </>
    );
  }

  return (
    <>
      <Navbar user={user} setUser={setUser} />

      {esewaFields && (
        <form
          id="esewa-form"
          method="POST"
          action="https://rc-epay.esewa.com.np/api/epay/main/v2/form"
          style={{ display: "none" }}
        >
          <input type="hidden" name="amount" value={esewaFields.amount} />
          <input type="hidden" name="tax_amount" value={esewaFields.tax_amount} />
          <input type="hidden" name="total_amount" value={esewaFields.total_amount} />
          <input type="hidden" name="transaction_uuid" value={esewaFields.transaction_uuid} />
          <input type="hidden" name="product_code" value={esewaFields.product_code} />
          <input
            type="hidden"
            name="product_service_charge"
            value={esewaFields.product_service_charge}
          />
          <input
            type="hidden"
            name="product_delivery_charge"
            value={esewaFields.product_delivery_charge}
          />
          <input type="hidden" name="success_url" value={esewaFields.success_url} />
          <input type="hidden" name="failure_url" value={esewaFields.failure_url} />
          <input
            type="hidden"
            name="signed_field_names"
            value={esewaFields.signed_field_names}
          />
          <input type="hidden" name="signature" value={esewaFields.signature} />
        </form>
      )}

      <div className="min-h-screen bg-gray-50">
        <div className="max-w-6xl mx-auto px-6 py-10">
          <h1 className="text-3xl font-bold mb-8">Checkout</h1>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="bg-white shadow-md rounded-xl p-6">
              <h2 className="text-2xl font-semibold mb-5">Delivery Details</h2>

              <div className="space-y-4">
                <div>
                  <label className="block mb-1 font-medium">Full Name</label>
                  <input
                    type="text"
                    name="full_name"
                    value={formData.full_name}
                    onChange={handleChange}
                    placeholder="Enter your full name"
                    className="w-full border border-gray-300 rounded-lg p-3 outline-none focus:ring-2 focus:ring-orange-500"
                  />
                  {errors.full_name && (
                    <p className="text-red-500 text-sm mt-1">
                      {errors.full_name}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block mb-1 font-medium">Phone Number</label>
                  <input
                    type="text"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="Enter phone number"
                    className="w-full border border-gray-300 rounded-lg p-3 outline-none focus:ring-2 focus:ring-orange-500"
                  />
                  {errors.phone && (
                    <p className="text-red-500 text-sm mt-1">{errors.phone}</p>
                  )}
                </div>

                <div>
                  <label className="block mb-1 font-medium">
                    Delivery Address
                  </label>
                  <textarea
                    name="address"
                    value={formData.address}
                    onChange={handleChange}
                    placeholder="Enter delivery address"
                    rows="3"
                    className="w-full border border-gray-300 rounded-lg p-3 outline-none focus:ring-2 focus:ring-orange-500"
                  />
                  {errors.address && (
                    <p className="text-red-500 text-sm mt-1">
                      {errors.address}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block mb-1 font-medium">City / Area</label>
                  <input
                    type="text"
                    name="city"
                    value={formData.city}
                    onChange={handleChange}
                    placeholder="Enter city or area"
                    className="w-full border border-gray-300 rounded-lg p-3 outline-none focus:ring-2 focus:ring-orange-500"
                  />
                  {errors.city && (
                    <p className="text-red-500 text-sm mt-1">{errors.city}</p>
                  )}
                </div>

                <div>
                  <label className="block mb-1 font-medium">Landmark</label>
                  <input
                    type="text"
                    name="landmark"
                    value={formData.landmark}
                    onChange={handleChange}
                    placeholder="Nearby landmark"
                    className="w-full border border-gray-300 rounded-lg p-3 outline-none focus:ring-2 focus:ring-orange-500"
                  />
                </div>

                <div>
                  <label className="block mb-1 font-medium">Delivery Note</label>
                  <textarea
                    name="delivery_note"
                    value={formData.delivery_note}
                    onChange={handleChange}
                    placeholder="Any note for delivery"
                    rows="3"
                    className="w-full border border-gray-300 rounded-lg p-3 outline-none focus:ring-2 focus:ring-orange-500"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-6">
              <div className="bg-white shadow-md rounded-xl p-6">
                {excludedItems.length > 0 && (
                  <div className="bg-yellow-50 border border-yellow-200 text-yellow-800 rounded-xl p-4 mb-4">
                    <p className="font-semibold mb-2">Unavailable items were excluded:</p>
                    <ul className="list-disc pl-5 text-sm">
                      {excludedItems.map((item) => (
                        <li key={item.cart_item_id}>{item.ingredient_name}</li>
                      ))}
                    </ul>
                  </div>
                )}

                <h2 className="text-2xl font-semibold mb-5">Order Summary</h2>

                <div className="space-y-4">
                  {cartItems.map((item) => (
                    <div
                      key={item.cart_item_id}
                      className="flex justify-between items-start border-b pb-3"
                    >
                      <div>
                        <p className="font-medium">{item.ingredient_name}</p>
                        <p className="text-sm text-gray-500">
                          {item.brand_name} • {item.weight}
                        </p>
                        <p className="text-sm text-gray-500">
                          Qty: {item.quantity}
                        </p>
                      </div>

                      <p className="font-medium">
                        Rs. {(Number(item.price) * Number(item.quantity)).toFixed(2)}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="mt-6 space-y-3 text-sm">
                  <div className="flex justify-between">
                    <span>Subtotal</span>
                    <span>Rs. {subtotal.toFixed(2)}</span>
                  </div>

                  <div className="flex justify-between">
                    <span>Delivery Charge</span>
                    <span>Rs. {deliveryCharge.toFixed(2)}</span>
                  </div>

                  <div className="flex justify-between text-lg font-bold border-t pt-3">
                    <span>Total</span>
                    <span>Rs. {totalAmount.toFixed(2)}</span>
                  </div>
                </div>
              </div>

              <div className="bg-white shadow-md rounded-xl p-6">
                <h2 className="text-2xl font-semibold mb-5">Payment Method</h2>

                <div className="space-y-3">
                  <label className="flex items-center gap-3 border rounded-lg p-3 cursor-pointer">
                    <input
                      type="radio"
                      name="payment_method"
                      value="COD"
                      checked={formData.payment_method === "COD"}
                      onChange={handleChange}
                    />
                    <span>Cash on Delivery</span>
                  </label>

                  <label className="flex items-center gap-3 border rounded-lg p-3 cursor-pointer">
                    <input
                      type="radio"
                      name="payment_method"
                      value="eSewa"
                      checked={formData.payment_method === "eSewa"}
                      onChange={handleChange}
                    />
                    <span className="flex items-center gap-2">
                      <span className="bg-green-500 text-white text-xs font-bold px-2 py-0.5 rounded">
                        eSewa
                      </span>
                      <span>eSewa</span>
                    </span>
                  </label>
                </div>

                <div className="mt-6">
                  {formData.payment_method === "COD" ? (
                    <button
                      onClick={handlePlaceOrder}
                      disabled={submitting}
                      className="w-full bg-orange-500 hover:bg-orange-600 text-white py-3 rounded-lg font-semibold disabled:opacity-60"
                    >
                      {submitting ? "Placing Order..." : "Place Order"}
                    </button>
                  ) : (
                    <button
                      onClick={handleEsewa}
                      disabled={submitting}
                      className="w-full bg-purple-600 hover:bg-purple-700 text-white py-3 rounded-lg font-semibold disabled:opacity-60"
                    >
                      {submitting ? "Redirecting to eSewa..." : "Pay with eSewa"}
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <Footer />

      <CustomModal
        isOpen={modal.open}
        message={modal.message}
        type={modal.type}
        onClose={closeModal}
      />
    </>
  );
}