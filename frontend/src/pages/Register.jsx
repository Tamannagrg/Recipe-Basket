import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

const Register = ({ setUser }) => {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    full_name: "",
    email: "",
    password: "",
  });

  const [error, setError] = useState("");

//   const handleSubmit = () => {
//     if (!form.name || !form.email || !form.password) return;

//     const userData = {
//       name: form.name,
//       email: form.email,
//     };

//     localStorage.setItem("user", JSON.stringify(userData));
//     setUser(userData);

//     navigate("/"); // redirect to home
//   };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
        const res = await axios.post("http://localhost:8000/api/auth/register", form);
        setUser(res.data.user);
        navigate("/");
        }catch (err) {
        setError("Registration failed");
        }
    }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <div className="bg-white p-8 rounded-2xl w-96 shadow-lg">

        <h2 className="text-2xl font-delius mb-6 text-center">Register</h2>
        {error && <p className="text-white-500 mb-4">{error}</p>} 

        <input
          type="text"
          placeholder="Full Name"
          className="w-full border p-2 mb-3 rounded"
          onChange={(e) => setForm({ ...form, full_name: e.target.value })}
        />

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
          onClick={handleSubmit}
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

      </div>
    </div>
  );
}

export default Register;