import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import axios from "axios";
import Navbar from "../components/Navbar";

export default function PaymentSuccess({ user, setUser }) {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const order_id = searchParams.get("order_id");
  const [order, setOrder] = useState(null);

  useEffect(() => {
    if (order_id) {
      axios
        .get(`http://localhost:8000/api/orders/${order_id}`)
        .then((res) => setOrder(res.data.order))
        .catch(console.error);
    }
  }, [order_id]);

  return (
    <>
      <Navbar user={user} setUser={setUser} />
      <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 max-w-md w-full p-8 text-center">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Payment Successful!</h1>
          <p className="text-gray-500 mb-2">Your order has been placed successfully.</p>
          {order_id && (
            <p className="text-sm text-gray-400 mb-6">
              Order #{`ORD-${String(order_id).padStart(5, "0")}`}
            </p>
          )}
          {order && (
            <p className="font-semibold text-orange-600 mb-6">
              Rs. {Number(order.total_amount).toFixed(2)} paid via eSewa
            </p>
          )}
          <div className="flex flex-col gap-3">
            <button
              onClick={() => navigate("/orders")}
              className="w-full bg-orange-500 hover:bg-orange-600 text-white py-3 rounded-xl font-medium"
            >
              View My Orders
            </button>
            <button
              onClick={() => navigate("/recipes")}
              className="w-full border border-gray-200 text-gray-600 hover:bg-gray-50 py-3 rounded-xl font-medium"
            >
              Continue Shopping
            </button>
          </div>
        </div>
      </div>
    </>
  );
}