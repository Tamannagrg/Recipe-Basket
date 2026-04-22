import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import axios from "axios";
import { getGuestCart, clearGuestCart } from "../utils/guestCart";
import logo from "../assets/logo.png";

const Login = ({ setUser }) => {
  const navigate = useNavigate();
  const location = useLocation();

  const from = location.state?.from || "/";

  const [form, setForm] = useState({
    email: "",
    password: "",
    rememberMe: false,
  });

  const [error, setError] = useState("");

  const [showPassword, setShowPassword] = useState({
    password: false,
  });

  const togglePassword = (field) => {
    setShowPassword((prev) => ({
      ...prev,
      [field]: !prev[field],
    }));
  };

  const mergeGuestCartToUserCart = async (loggedInUser) => {
    const guestItems = getGuestCart();

    if (!guestItems || guestItems.length === 0) return;

    const cartRes = await axios.post("http://localhost:8000/api/cart", {
      user_id: loggedInUser.user_id,
    });

    const cart_id = cartRes.data.cart_id;

    for (const item of guestItems) {
      const linkedRecipes = item.linked_recipes || [];

      if (linkedRecipes.length > 0) {
        for (const recipe of linkedRecipes) {
          for (let i = 0; i < Number(item.quantity || 1); i++) {
            await axios.post("http://localhost:8000/api/cart/add", {
              cart_id,
              product_id: item.product_id,
              ingredient_id: item.ingredient_id,
              recipe_id: recipe.recipe_id,
            });
          }
        }
      } else {
        for (let i = 0; i < Number(item.quantity || 1); i++) {
          await axios.post("http://localhost:8000/api/cart/add", {
            cart_id,
            product_id: item.product_id,
            ingredient_id: item.ingredient_id,
          });
        }
      }
    }

    clearGuestCart();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      const res = await axios.post(
        "http://localhost:8000/api/auth/login",
        form,
        { withCredentials: true }
      );

      const loggedInUser = res.data.user;
      setUser(loggedInUser);

      await mergeGuestCartToUserCart(loggedInUser);

      navigate(from === "/checkout" ? "/checkout" : "/cart");
    } catch (err) {
      if (err.response && err.response.data.message) {
        setError(err.response.data.message);
      } else {
        setError("Login failed");
      }
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <form
        className="relative bg-white p-8 rounded-2xl w-96 shadow-lg"
        onSubmit={handleSubmit}
      >
        <button
          type="button"
          onClick={() => navigate(from)}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 text-2xl leading-none"
        >
          &times;
        </button>

        <div className="flex flex-col items-center mb-6">
          <img
            src={logo}
            alt="Recipe Basket Logo"
            className="h-14 object-contain mb-3"
          />
          <h2 className="text-2xl font-delius text-center">Login</h2>
        </div>

        {error && <p className="text-red-500 mb-4">{error}</p>}

        <input
          type="email"
          placeholder="Email"
          className="w-full border p-2 mb-3 rounded"
          required
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
        />

        <div className="relative mb-2">
          <input
            type={showPassword.password ? "text" : "password"}
            placeholder="Password"
            required
            className="w-full border p-2 rounded"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
          />

          <span
            onClick={() => togglePassword("password")}
            className="absolute right-3 top-3 cursor-pointer text-gray-500"
          >
            {showPassword.password ? <FaEye /> : <FaEyeSlash />}
          </span>
        </div>

        <label className="flex items-center gap-2 mb-4 text-sm text-gray-700">
          <input
            type="checkbox"
            checked={form.rememberMe}
            onChange={(e) =>
              setForm({ ...form, rememberMe: e.target.checked })
            }
          />
          Remember me
        </label>

        <button className="w-full bg-orange-500 text-white py-2 rounded hover:bg-orange-600 transition">
          Login
        </button>

        <p className="text-center mt-4 text-sm">
          Don’t have an account?
          <span
            onClick={() => navigate("/register", { state: { from } })}
            className="text-orange-500 ml-1 cursor-pointer"
          >
            Register
          </span>
        </p>
      </form>
    </div>
  );
};

export default Login;