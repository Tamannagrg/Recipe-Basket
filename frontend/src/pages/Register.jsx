import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import axios from "axios";
import { getGuestCart, clearGuestCart } from "../utils/guestCart";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import logo from "../assets/logo.png";

const Register = ({ setUser }) => {
  const navigate = useNavigate();
  const location = useLocation();

  const from = location.state?.from || "/";

  const [form, setForm] = useState({
    full_name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [errors, setErrors] = useState({});
  const [error, setError] = useState("");

  const validate = () => {
    let newErrors = {};

    if (!form.full_name.trim()) {
      newErrors.full_name = "Full name is required";
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!form.email) {
      newErrors.email = "Email is required";
    } else if (!emailPattern.test(form.email)) {
      newErrors.email = "Enter a valid email address";
    }

    if (!form.password) {
      newErrors.password = "Password is required";
    } else if (form.password.length <= 6) {
      newErrors.password = "Password must be at least 6 characters";
    }

    if (!form.confirmPassword) {
      newErrors.confirmPassword = "Confirm your password";
    } else if (form.password !== form.confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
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

    if (!validate()) return;

    try {
      const res = await axios.post("http://localhost:8000/api/auth/register", {
        full_name: form.full_name,
        email: form.email,
        password: form.password,
      });

      const registeredUser = res.data.user;
      setUser(registeredUser);

      await mergeGuestCartToUserCart(registeredUser);

      navigate(from === "/checkout" ? "/checkout" : "/cart");
    } catch (err) {
      if (err.response?.data?.message) {
        setError(err.response.data.message);
      } else {
        setError("Registration failed");
      }
    }
  };

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const togglePassword = (field) => {
    setShowPassword((prev) => ({
      ...prev,
      [field]: !prev[field],
    }));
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

        <h2 className="text-2xl font-delius mb-6 text-center">Register</h2>

        {error && <p className="text-red-500 mb-4">{error}</p>}
        
        <div className="space-y-4">
        <input
          type="text"
          placeholder="Full Name"
          className="w-full border p-2 mb-3 rounded"
          onChange={(e) => setForm({ ...form, full_name: e.target.value })}
        />
        {errors.full_name && (
          <p className="text-red-500 text-sm mb-3">{errors.full_name}</p>
        )}

        <input
          type="email"
          placeholder="Email"
          className="w-full border p-2 mb-3 rounded"
          onChange={(e) => setForm({ ...form, email: e.target.value })}
        />
        {errors.email && (
          <p className="text-red-500 text-sm mb-3">{errors.email}</p>
        )}

        <div className="relative">
          <input
            type={showPassword ? "text" : "password"}
            placeholder="Password"
            className="w-full border p-2 rounded"
            onChange={(e) => setForm({ ...form, password: e.target.value })}
          />
          <span
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3 top-3 cursor-pointer text-gray-500"
          >
            {showPassword ? <FaEye /> : <FaEyeSlash />}
          </span>
        </div>

        {errors.password && (
          <p className="text-red-500 text-sm mb-3">{errors.password}</p>
        )}

        <div className="relative">
          <input
            type={showConfirmPassword ? "text" : "password"}
            placeholder="Confirm Password"
            className="w-full border p-2 rounded mt-2"
            onChange={(e) =>
              setForm({ ...form, confirmPassword: e.target.value })
            }
          />
          <span
            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
            className="absolute right-3 top-3 cursor-pointer text-gray-500"
          >
            {showConfirmPassword ? <FaEye /> : <FaEyeSlash />}
          </span>
        </div>

        {errors.confirmPassword && (
          <p className="text-red-500 text-sm mb-4">
            {errors.confirmPassword}
          </p>
        )}

        <button className="w-full bg-orange-500 text-white py-2 rounded hover:bg-orange-600 transition">
          Register
        </button>
        </div>

        <p className="text-center mt-4 text-sm">
          Already have an account?
          <span
            onClick={() => navigate("/login", { state: { from } })}
            className="text-orange-500 ml-1 cursor-pointer"
          >
            Login
          </span>
        </p>
      </form>
    </div>
  );
};

export default Register;