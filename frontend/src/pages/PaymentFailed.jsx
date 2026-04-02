import { useNavigate, useSearchParams } from "react-router-dom";
import Navbar from "../components/Navbar";

export default function PaymentFailed({ user, setUser }) {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const reason = searchParams.get("reason");

  const messages = {
    cancelled: "You cancelled the payment.",
    invalid_signature: "Payment verification failed.",
    verification_failed: "Could not verify payment with eSewa.",
    no_data: "No payment data received.",
    server_error: "A server error occurred.",
  };

  return (
    <>
      <Navbar user={user} setUser={setUser} />
      <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 max-w-md w-full p-8 text-center">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Payment Failed</h1>
          <p className="text-gray-500 mb-6">
            {messages[reason] || "Something went wrong with your payment."}
          </p>
          <div className="flex flex-col gap-3">
            <button
              onClick={() => navigate("/cart")}
              className="w-full bg-orange-500 hover:bg-orange-600 text-white py-3 rounded-xl font-medium"
            >
              Back to Cart
            </button>
            <button
              onClick={() => navigate("/recipes")}
              className="w-full border border-gray-200 text-gray-600 hover:bg-gray-50 py-3 rounded-xl font-medium"
            >
              Browse Recipes
            </button>
          </div>
        </div>
      </div>
    </>
  );
}