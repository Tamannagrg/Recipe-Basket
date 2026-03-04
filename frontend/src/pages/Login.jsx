import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

const Login = ({setUser}) => {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const [error, setError] = useState("");

  // const handleSubmit = () => {
  //   if (!form.email || !form.password) return;

  //   const userData = {
  //     name: form.email.split("@")[0],
  //     email: form.email,
  //   };

  //   localStorage.setItem("user", JSON.stringify(userData));
  //   setUser(userData);

  //   navigate("/");
  // };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const res = await axios.post("http://localhost:8000/api/auth/login", form);
      setUser(res.data.user);
      navigate("/");
    }catch (err) {
      setError("Invalid email or password");
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <form className="bg-white p-8 rounded-2xl w-96 shadow-lg" onSubmit={handleSubmit}>

        <h2 className="text-2xl font-delius mb-6 text-center">Login</h2>
        {error && <p className="text-white-500 mb-4">{error}</p>}  

        <input
          type="email"
          placeholder="Email"
          className="w-full border p-2 mb-3 rounded"
          onChange={(e) => setForm({ ...form, email: e.target.value })}
        />

        <input
          type="password"
          placeholder="Password"
          className="w-full border p-2 mb-4 rounded"
          onChange={(e) => setForm({ ...form, password: e.target.value })}
        />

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