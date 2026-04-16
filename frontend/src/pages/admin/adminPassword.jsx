import { useState } from "react";
import axios from "axios";
import Sidebar from "./Sidebar";
import { FaEye, FaEyeSlash } from "react-icons/fa";

export default function AdminPassword({ setUser }) {
  const [errors, setErrors] = useState({
    current: "",
    newPass: [],
    confirm: "",
    server: "",
  });

  const [successMessage, setSuccessMessage] = useState("");
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    current: "",
    newPass: "",
    confirm: "",
  });

  const [show, setShow] = useState({
    current: false,
    new: false,
    confirm: false,
  });

  const toggle = (field) => {
    setShow((prev) => ({
      ...prev,
      [field]: !prev[field],
    }));
  };

  const validatePassword = () => {
    const newErrors = {
      current: "",
      newPass: [],
      confirm: "",
      server: "",
    };

    if (!form.current || !form.newPass || !form.confirm) {
      newErrors.current = "All fields are required";
    }

    if (form.newPass.length < 6) {
      newErrors.newPass.push("Must be at least 6 characters");
    }

    if (!/\d/.test(form.newPass)) {
      newErrors.newPass.push("Must include at least one number");
    }

    if (!/[!@#$%^&*(),.?":{}|<>_\-\\[\];'/+=`~]/.test(form.newPass)) {
      newErrors.newPass.push("Must include a special character (@, #, etc.)");
    }

    if (form.newPass !== form.confirm) {
      newErrors.confirm = "Passwords do not match";
    }

    setErrors(newErrors);

    return (
      !newErrors.current &&
      newErrors.newPass.length === 0 &&
      !newErrors.confirm
    );
  };

  const handleCancel = () => {
    setForm({
      current: "",
      newPass: "",
      confirm: "",
    });

    setErrors({
      current: "",
      newPass: [],
      confirm: "",
      server: "",
    });

    setSuccessMessage("");
  };

  const handleSave = async () => {
    const isValid = validatePassword();
    if (!isValid) return;

    try {
      setSaving(true);
      setSuccessMessage("");
      setErrors({
        current: "",
        newPass: [],
        confirm: "",
        server: "",
      });

      const res = await axios.put(
        "http://localhost:8000/api/profile/password",
        {
          current_password: form.current,
          new_password: form.newPass,
          confirm_password: form.confirm,
        },
        {
          withCredentials: true,
        }
      );

      setSuccessMessage(res.data.message || "Password updated successfully");
      setForm({
        current: "",
        newPass: "",
        confirm: "",
      });
    } catch (err) {
      console.error("Failed to update password:", err);
      setErrors((prev) => ({
        ...prev,
        server:
          err.response?.data?.message || "Failed to update password",
      }));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f8f9fb]">
      <Sidebar setUser={setUser} />

      <div className="ml-64 px-8 py-10">
        <div className="max-w-3xl mx-auto">
          <div className="mb-8">
            <h1 className="text-3xl font-semibold">Security Settings</h1>
            <p className="text-gray-500 mt-2">
              Update your password to keep your account secure.
            </p>
          </div>

          <div className="bg-white p-8 rounded-2xl shadow-sm border">
            {successMessage && (
              <div className="mb-5 rounded-xl px-4 py-3 text-sm bg-green-50 text-green-700 border border-green-200">
                {successMessage}
              </div>
            )}

            {errors.server && (
              <div className="mb-5 rounded-xl px-4 py-3 text-sm bg-red-50 text-red-700 border border-red-200">
                {errors.server}
              </div>
            )}

            <div className="mb-5">
              <label className="block text-sm mb-2">Current Password</label>
              <div className="relative">
                <input
                  type={show.current ? "text" : "password"}
                  value={form.current}
                  onChange={(e) =>
                    setForm({ ...form, current: e.target.value })
                  }
                  className="w-full border p-3 rounded-lg focus:ring-2 focus:ring-orange-300 outline-none"
                />
                <span
                  onClick={() => toggle("current")}
                  className="absolute right-3 top-3 cursor-pointer"
                >
                  {show.current ? <FaEye /> : <FaEyeSlash />}
                </span>
              </div>
              {errors.current && (
                <p className="text-red-500 text-sm mt-2">{errors.current}</p>
              )}
            </div>

            <div className="mb-5">
              <label className="block text-sm mb-2">New Password</label>
              <div className="relative">
                <input
                  type={show.new ? "text" : "password"}
                  value={form.newPass}
                  onChange={(e) =>
                    setForm({ ...form, newPass: e.target.value })
                  }
                  className="w-full border p-3 rounded-lg focus:ring-2 focus:ring-orange-300 outline-none"
                />
                <span
                  onClick={() => toggle("new")}
                  className="absolute right-3 top-3 cursor-pointer"
                >
                  {show.new ? <FaEye /> : <FaEyeSlash />}
                </span>
              </div>

              {errors.newPass.length > 0 && (
                <ul className="text-red-500 text-sm mt-2 space-y-1">
                  {errors.newPass.map((err, index) => (
                    <li key={index}>• {err}</li>
                  ))}
                </ul>
              )}
            </div>

            <div className="mb-6">
              <label className="block text-sm mb-2">Confirm New Password</label>
              <div className="relative">
                <input
                  type={show.confirm ? "text" : "password"}
                  value={form.confirm}
                  onChange={(e) =>
                    setForm({ ...form, confirm: e.target.value })
                  }
                  className="w-full border p-3 rounded-lg focus:ring-2 focus:ring-orange-300 outline-none"
                />
                <span
                  onClick={() => toggle("confirm")}
                  className="absolute right-3 top-3 cursor-pointer"
                >
                  {show.confirm ? <FaEye /> : <FaEyeSlash />}
                </span>
              </div>

              {errors.confirm && (
                <p className="text-red-500 text-sm mt-2">{errors.confirm}</p>
              )}
            </div>

            <div className="flex gap-4">
              <button
                onClick={handleSave}
                disabled={saving}
                className="bg-orange-500 hover:bg-orange-600 text-white px-6 py-3 rounded-lg disabled:opacity-60"
              >
                {saving ? "Saving..." : "Save Changes"}
              </button>

              <button
                onClick={handleCancel}
                disabled={saving}
                className="bg-gray-200 px-6 py-3 rounded-lg"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}