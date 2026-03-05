// MyOrders.jsx
import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

export default function MyOrders({ user, setUser }) {
  const navigate = useNavigate();

  // Protect route (redirect if not logged in)
  useEffect(() => {
    if (!user) {
      navigate("/");
    }
  }, [user, navigate]);

  if (!user) return null;

  return (
    <>
      <Navbar user={user} setUser={setUser}/>
      <div className="p-8 flex flex-col items-center justify-center min-h-[70vh] gap-6">
        <h1 className="text-3xl font-bold text-gray-700">My Orders</h1>
        
        <div className="bg-white shadow-lg rounded-xl p-10 text-center">
          <p className="text-xl text-gray-500 mb-6">No orders yet!</p>

          <button
            onClick={() => navigate("/recipes")}
            className="px-6 py-3 bg-orange-500 text-white rounded-lg hover:bg-orange-600"
          >
            ← Browse Recipes
          </button>
        </div>
      </div>
      <Footer />
    </>
  );
}