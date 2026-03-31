import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

const Register = ({ setUser }) => {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    full_name: "",
    email: "",
    password: "",
    confirmPassword: ""
  });

  const [errors, setErrors] = useState({});

  const validate = () => {
    let newErrors = {};

    // Full name
    if (!form.full_name.trim()) {
      newErrors.full_name = "Full name is required";
    }

    // Email validation
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!form.email) {
      newErrors.email = "Email is required";
    } else if (!emailPattern.test(form.email)) {
      newErrors.email = "Enter a valid email address";
    }

    // Password
    if (!form.password) {
      newErrors.password = "Password is required";
    } else if (form.password.length <= 6) {
      newErrors.password = "Password must be at least 6 characters";
    }

    // Confirm password
    if (!form.confirmPassword) {
      newErrors.confirmPassword = "Confirm your password";
    } else if (form.password !== form.confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match";
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
      e.preventDefault();

      if (!validate()) return;

      try {
      const res = await axios.post("http://localhost:8000/api/auth/register", 
        {
          full_name: form.full_name,
          email: form.email,
          password: form.password
        }
      );
      setUser(res.data.user);
      navigate("/");
      }catch (err) {
      setError("Registration failed");
      }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <form className="bg-white p-8 rounded-2xl w-96 shadow-lg" onSubmit={handleSubmit}>

        <h2 className="text-2xl font-delius mb-6 text-center">Register</h2>
        {/* {error && <p className="text-white-500 mb-4">{error}</p>}  */}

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

        <input
          type="password"
          placeholder="Password"
          className="w-full border p-2 mb-4 rounded"
          onChange={(e) => setForm({ ...form, password: e.target.value })}
        />
        {errors.password && (
          <p className="text-red-500 text-sm mb-3">{errors.password}</p>
        )}

        <input
          type="password"
          placeholder="Confirm Password"
          className="w-full border p-2 rounded mt-2"
          onChange={(e) =>
            setForm({ ...form, confirmPassword: e.target.value })
          }
        />
        {errors.confirmPassword && (
          <p className="text-red-500 text-sm mb-4">
            {errors.confirmPassword}
          </p>
        )}

        <button
          className="w-full bg-orange-500 text-white py-2 rounded hover:bg-orange-600 transition"
        >
          Register
        </button>

        <p className="text-center mt-4 text-sm">
          Already have an account?
          <span
            onClick={() => navigate("/login")}
            className="text-orange-500 ml-1 cursor-pointer"
          >
            Login
          </span>
        </p>

      </form>
    </div>
  );
}

export default Register;