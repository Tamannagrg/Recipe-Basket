import { useState } from "react";

export default function LoginModal({ setShowLogin, setUser }) {
  const [isRegister, setIsRegister] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
  });

  const handleSubmit = () => {
    if (!form.email || !form.password || (isRegister && !form.name))
    return;

    const userData = {
      name: isRegister ? form.name : form.email.split("@")[0],
      email: form.email,
    };

    localStorage.setItem("user", JSON.stringify(userData));
    setUser(userData);
    setShowLogin(false);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center">
      <div className="bg-white p-8 rounded-2xl w-96 shadow-lg">

        <h2 className="text-2xl font-delius mb-4 text-center">
          {isRegister ? "Register" : "Login"}
        </h2>

        {isRegister && (
          <input
            type="text"
            placeholder="Name"
            className="w-full border p-2 mb-3 rounded"
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
        )}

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
          {isRegister ? "Register" : "Login"}
        </button>

        <p className="text-center mt-4 text-sm">
          {isRegister ? "Already have an account?" : "Don't have an account?"}
          <button
            onClick={() => setIsRegister(!isRegister)}
            className="text-orange-500 ml-1"
          >
            {isRegister ? "Log in" : "Register"}
          </button>
        </p>

      </div>
    </div>
  );
}