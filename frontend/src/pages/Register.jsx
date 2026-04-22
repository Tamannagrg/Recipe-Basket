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
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const validate = () => {
    let newErrors = {};

    // Full name
    if (!form.full_name.trim()) {
      newErrors.full_name = "Full name is required";
    } else if (form.full_name.trim().length < 3) {
      newErrors.full_name = "Full name must be at least 3 characters long";
    }

    // Email
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!form.email.trim()) {
      newErrors.email = "Email is required";
    } else if (!emailPattern.test(form.email.trim())) {
      newErrors.email = "Please enter a valid email address";
    }

    // Password
    if (!form.password) {
      newErrors.password = "Password is required";
    } else if (form.password.length < 6) {
      newErrors.password = "Password must be at least 6 characters long";
    } else if (!/\d/.test(form.password)) {
      newErrors.password = "Password must include at least one number";
    } else if (!/[!@#$%^&*(),.?":{}|<>_\-\\[\];'/+=`~]/.test(form.password)) {
      newErrors.password = "Password must include at least one special character";
    }

    // Confirm password
    if (!form.confirmPassword) {
      newErrors.confirmPassword = "Confirm your password";
    } else if (!newErrors.password && form.password !== form.confirmPassword) {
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

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));

    setErrors((prev) => ({
      ...prev,
      [name]: "",
    }));

    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!validate()) return;

    try {
      const res = await axios.post("http://localhost:8000/api/auth/register", {
        full_name: form.full_name.trim(),
        email: form.email.trim().toLowerCase(),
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

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 px-4">
      <form
        className="relative bg-white p-8 rounded-2xl w-full max-w-md shadow-lg"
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
          <h2 className="text-2xl font-delius text-center">Register</h2>
        </div>

        {error && <p className="text-red-500 text-sm mb-4">{error}</p>}

        <div className="space-y-4">
          <div>
            <input
              type="text"
              name="full_name"
              placeholder="Full Name"
              value={form.full_name}
              onChange={handleChange}
              className="w-full border p-3 rounded outline-none focus:ring-2 focus:ring-orange-200"
            />
            {errors.full_name && (
              <p className="text-red-500 text-sm mt-1">{errors.full_name}</p>
            )}
          </div>

          <div>
            <input
              type="email"
              name="email"
              placeholder="Email"
              value={form.email}
              onChange={handleChange}
              className="w-full border p-3 rounded outline-none focus:ring-2 focus:ring-orange-200"
            />
            {errors.email && (
              <p className="text-red-500 text-sm mt-1">{errors.email}</p>
            )}
          </div>

          <div>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                placeholder="Password"
                value={form.password}
                onChange={handleChange}
                className="w-full border p-3 rounded outline-none focus:ring-2 focus:ring-orange-200 pr-10"
              />
              <span
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-gray-500"
              >
                {showPassword ? <FaEye /> : <FaEyeSlash />}
              </span>
            </div>
            {errors.password && (
              <p className="text-red-500 text-sm mt-1">{errors.password}</p>
            )}
          </div>

          <div>
            <div className="relative">
              <input
                type={showConfirmPassword ? "text" : "password"}
                name="confirmPassword"
                placeholder="Confirm Password"
                value={form.confirmPassword}
                onChange={handleChange}
                className="w-full border p-3 rounded outline-none focus:ring-2 focus:ring-orange-200 pr-10"
              />
              <span
                onClick={() =>
                  setShowConfirmPassword(!showConfirmPassword)
                }
                className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-gray-500"
              >
                {showConfirmPassword ? <FaEye /> : <FaEyeSlash />}
              </span>
            </div>
            {errors.confirmPassword && (
              <p className="text-red-500 text-sm mt-1">
                {errors.confirmPassword}
              </p>
            )}
          </div>

          <button
            type="submit"
            className="w-full bg-orange-500 text-white py-3 rounded hover:bg-orange-600 transition"
          >
            Register
          </button>
        </div>

        <p className="text-center mt-4 text-sm">
          Already have an account?
          <span
            onClick={() => navigate("/login", { state: { from } })}
            className="text-orange-500 ml-1 cursor-pointer hover:underline"
          >
            Login
          </span>
        </p>
      </form>
    </div>
  );
};

export default Register;