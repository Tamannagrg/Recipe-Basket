// CartPage.jsx
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

export default function CartPage({ user, setUser }) {
  const navigate = useNavigate();

  return (
    <>
      <Navbar user={user} setUser={setUser}/>
      <div className="p-8 flex flex-col items-center justify-center min-h-[70vh] gap-6">
        <h1 className="text-3xl font-bold text-gray-700">Empty Cart!!</h1>
        <p className="text-gray-500 text-lg">Would you like to shop?</p>
        <button
          onClick={() => navigate("/recipes")}
          className="px-6 py-3 bg-orange-500 text-white rounded-lg hover:bg-orange-600"
        >
          ← Browse Recipes
        </button>
      </div>
      <Footer />
    </>
  );
}