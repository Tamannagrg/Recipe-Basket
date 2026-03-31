import { useLocation, useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

export default function OrderSuccess({ user, setUser }) {
  const navigate = useNavigate();
  const location = useLocation();

  const orderData = location.state;

  if (!orderData) {
    return (
      <>
        <Navbar user={user} setUser={setUser} />
        <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
          <div className="bg-white shadow-md rounded-2xl p-8 max-w-md w-full text-center">
            <h1 className="text-2xl font-bold text-gray-800 mb-3">
              No Order Found
            </h1>
            <p className="text-gray-500 mb-6">
              We could not find order details for this page.
            </p>
            <button
              onClick={() => navigate("/")}
              className="bg-orange-500 hover:bg-orange-600 text-white px-6 py-3 rounded-xl font-medium"
            >
              Go to Home
            </button>
          </div>
        </div>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Navbar user={user} setUser={setUser} />

      <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4 py-10">
        <div className="bg-white shadow-md rounded-2xl p-8 max-w-xl w-full text-center">
          <div className="w-20 h-20 mx-auto rounded-full bg-green-100 flex items-center justify-center mb-5">
            <svg
              className="w-10 h-10 text-green-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2.5}
                d="M5 13l4 4L19 7"
              />
            </svg>
          </div>

          <h1 className="text-3xl font-bold text-gray-800 mb-2">
            Order Confirmed
          </h1>

          <p className="text-gray-500 mb-8">
            Thank you. Your order has been placed successfully.
          </p>

          <div className="bg-gray-50 rounded-xl p-6 text-left space-y-4 border">
            <div className="flex justify-between">
              <span className="text-gray-500">Order Number</span>
              <span className="font-semibold">
                {`ORD-${orderData.order_id.toString().padStart(5, "0")}`}
                </span>
            </div>

            <div className="flex justify-between">
              <span className="text-gray-500">Total Price</span>
              <span className="font-semibold">
                Rs. {Number(orderData.total_amount).toFixed(2)}
              </span>
            </div>

            <div className="flex justify-between">
              <span className="text-gray-500">Payment Method</span>
              <span className="font-semibold">{orderData.payment_method}</span>
            </div>

            <div className="flex justify-between">
              <span className="text-gray-500">Payment Status</span>
              <span className="font-semibold">{orderData.payment_status}</span>
            </div>

            <div className="flex justify-between">
              <span className="text-gray-500">Order Status</span>
              <span className="font-semibold">{orderData.order_status}</span>
            </div>
          </div>

          <div className="mt-8 flex flex-col sm:flex-row gap-3">
            <button
              onClick={() => navigate("/recipes")}
              className="flex-1 bg-orange-500 hover:bg-orange-600 text-white py-3 rounded-xl font-medium"
            >
              Continue Shopping
            </button>

            <button
              onClick={() => navigate("/orders")}
              className="flex-1 border border-gray-300 hover:bg-gray-50 text-gray-700 py-3 rounded-xl font-medium"
            >
              View My Orders
            </button>
          </div>
        </div>
      </div>

      <Footer />
    </>
  );
}