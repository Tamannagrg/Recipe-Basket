import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import axios from "axios";

const Login = ({setUser}) => {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const res = await axios.post("http://localhost:8000/api/auth/login", form);
      //save the logged-in user
      setUser(res.data.user);
      // Redirect based on role
      navigate("/"); // customer home
    }catch (err) {

      if (err.response && err.response.data.message) {
        setError(err.response.data.message);
      } else {
        setError("Login failed");
      }
    
    }
  }

  const [showPassword, setShowPassword] = useState({
    password: false,
  });

  const togglePassword = (field) => {
    setShowPassword((prev) => ({
      ...prev,
      [field]: !prev[field],
    }));
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <form className="bg-white p-8 rounded-2xl w-96 shadow-lg" onSubmit={handleSubmit}>

        <h2 className="text-2xl font-delius mb-6 text-center">Login</h2>
        {error && <p className="text-red-500 mb-4">{error}</p>}  

        <input
          type="email"
          placeholder="Email"
          className="w-full border p-2 mb-3 rounded" required
          onChange={(e) => setForm({ ...form, email: e.target.value })} 
        />
        <div className="relative mb-4">
          <input
            type={showPassword.password ? "text" : "password"}
            placeholder="Password" required
            className="w-full border p-2 mb-4 rounded"
            onChange={(e) => setForm({ ...form, password: e.target.value })}
          />

          <span
              onClick={() => togglePassword("password")}
              className="absolute right-3 top-3 cursor-pointer text-gray-500"
            >
              {showPassword.password ? <FaEye /> : <FaEyeSlash />}
            </span>
          </div>

        <button
          className="w-full bg-orange-500 text-white py-2 rounded hover:bg-orange-600 transition"
        >
          Login
        </button>

        <p className="text-center mt-4 text-sm">
          Don’t have an account?
          <span
            onClick={() => navigate("/register")}
            className="text-orange-500 ml-1 cursor-pointer"
          >
            Register
          </span>
        </p>

      </form>
    </div>
  );
}
export default Login;