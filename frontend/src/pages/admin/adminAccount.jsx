import { useEffect, useState } from "react";
import axios from "axios";
import Sidebar from "./Sidebar";
import { FaCamera, FaUserCircle } from "react-icons/fa";

export default function AdminAccount({ setUser }) {
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [profile, setProfile] = useState(null);

  const [form, setForm] = useState({
    full_name: "",
    email: "",
    phone: "",
    address: "",
    date_of_birth: "",
    profile_image: null,
  });

  const [selectedImage, setSelectedImage] = useState(null);
  const [preview, setPreview] = useState("");

  const fetchProfile = async () => {
    try {
      const res = await axios.get("http://localhost:8000/api/profile/me", {
        withCredentials: true,
      });

      const data = res.data;
      setProfile(data);

      setForm({
        full_name: data.full_name || "",
        email: data.email || "",
        phone: data.phone || "",
        address: data.address || "",
        date_of_birth: data.date_of_birth
          ? data.date_of_birth.split("T")[0]
          : "",
        profile_image: null,
      });

      setPreview(
        data.profile_image ? `http://localhost:8000${data.profile_image}` : ""
      );
    } catch (err) {
      console.error("Failed to fetch profile:", err);
      setMessage("Failed to load profile.");
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const handleChange = (e) => {
    setForm((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setSelectedImage(file);
    setForm((prev) => ({
      ...prev,
      profile_image: file,
    }));
    setPreview(URL.createObjectURL(file));
  };

  const handleCancel = () => {
    if (!profile) return;

    setEditing(false);
    setSaving(false);
    setMessage("");
    setSelectedImage(null);

    setForm({
      full_name: profile.full_name || "",
      email: profile.email || "",
      phone: profile.phone || "",
      address: profile.address || "",
      date_of_birth: profile.date_of_birth
        ? profile.date_of_birth.split("T")[0]
        : "",
      profile_image: null,
    });

    setPreview(
      profile.profile_image
        ? `http://localhost:8000${profile.profile_image}`
        : ""
    );
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      setMessage("");

      // Update account info
      const accountData = new FormData();
      accountData.append("full_name", form.full_name);
      accountData.append("email", form.email);

      if (selectedImage) {
        accountData.append("profile_image", selectedImage);
      }

      const accountRes = await axios.put(
        "http://localhost:8000/api/profile/account",
        accountData,
        {
          withCredentials: true,
        }
      );

      // Update additional details
      await axios.put(
        "http://localhost:8000/api/profile/details",
        {
          phone: form.phone,
          address: form.address,
          date_of_birth: form.date_of_birth,
        },
        {
          withCredentials: true,
        }
      );

      if (setUser) {
        setUser((prev) => ({
          ...prev,
          full_name: accountRes.data.user.full_name,
          email: accountRes.data.user.email,
        }));
      }

      await fetchProfile();
      setSelectedImage(null);
      setEditing(false);
      setMessage("Profile updated successfully.");
    } catch (err) {
      console.error("Failed to update profile:", err);
      setMessage(
        err.response?.data?.message || "Failed to update profile."
      );
    } finally {
      setSaving(false);
    }
  };

  const displayValue = (value) => {
    return value && String(value).trim() !== "" ? value : "Not added";
  };

  return (
    <div className="min-h-screen bg-[#f8f9fb]">
      <Sidebar setUser={setUser} />

      <div className="ml-64 px-8 py-10">
        <div className="max-w-6xl mx-auto">
          <div className="mb-8">
            <h1 className="text-3xl font-semibold text-gray-900 mt-10 mb-15">
              Account Info
            </h1>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-[320px_1fr] gap-8">
            <div className="bg-white rounded-3xl shadow-sm border border-slate-200 p-8 flex flex-col items-center">
              <div className="relative">
                <div className="w-52 h-52 rounded-full border-4 border-orange-100 shadow bg-orange-50 overflow-hidden flex items-center justify-center">
                  {preview ? (
                    <img
                      src={preview}
                      alt="Admin Profile"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <FaUserCircle className="text-[170px] text-orange-300" />
                  )}
                </div>

                {editing && (
                  <label className="absolute bottom-3 right-3 w-11 h-11 rounded-full bg-orange-500 hover:bg-orange-600 text-white flex items-center justify-center cursor-pointer shadow-md transition">
                    <FaCamera size={16} />
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageChange}
                      className="hidden"
                    />
                  </label>
                )}
              </div>

              <h2 className="mt-6 text-xl font-semibold text-gray-900 text-center">
                {displayValue(form.full_name)}
              </h2>
              <p className="text-sm text-gray-500 mt-1">Admin</p>

              {!editing && (
                <button
                  onClick={() => setEditing(true)}
                  className="mt-8 w-full py-3 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-medium transition"
                >
                  Edit Profile
                </button>
              )}
            </div>

            <div className="bg-white rounded-3xl shadow-sm border border-slate-200 p-8">
              <div className="flex items-center justify-between mb-8">
                <div>
                  <h2 className="text-2xl font-semibold text-gray-900">
                    Your Details
                  </h2>
                  <p className="text-gray-500 mt-1">
                    {editing
                      ? "Update your account information below."
                      : "Your current account information."}
                  </p>
                </div>
              </div>

              {message && (
                <div
                  className={`mb-6 rounded-xl px-4 py-3 text-sm ${
                    message.toLowerCase().includes("success")
                      ? "bg-green-50 text-green-700 border border-green-200"
                      : "bg-red-50 text-red-700 border border-red-200"
                  }`}
                >
                  {message}
                </div>
              )}

              {!editing ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="rounded-2xl bg-slate-50 border border-slate-200 p-5">
                    <p className="text-sm text-gray-500 mb-2">Full Name</p>
                    <p className="text-base font-medium text-gray-900">
                      {displayValue(form.full_name)}
                    </p>
                  </div>

                  <div className="rounded-2xl bg-slate-50 border border-slate-200 p-5">
                    <p className="text-sm text-gray-500 mb-2">Email</p>
                    <p className="text-base font-medium text-gray-900 break-all">
                      {displayValue(form.email)}
                    </p>
                  </div>

                  <div className="rounded-2xl bg-slate-50 border border-slate-200 p-5">
                    <p className="text-sm text-gray-500 mb-2">Phone Number</p>
                    <p className="text-base font-medium text-gray-900">
                      {displayValue(form.phone)}
                    </p>
                  </div>

                  <div className="rounded-2xl bg-slate-50 border border-slate-200 p-5">
                    <p className="text-sm text-gray-500 mb-2">Date of Birth</p>
                    <p className="text-base font-medium text-gray-900">
                      {displayValue(form.date_of_birth)}
                    </p>
                  </div>

                  <div className="rounded-2xl bg-slate-50 border border-slate-200 p-5 md:col-span-2">
                    <p className="text-sm text-gray-500 mb-2">Address</p>
                    <p className="text-base font-medium text-gray-900 whitespace-pre-line">
                      {displayValue(form.address)}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Full Name
                    </label>
                    <input
                      type="text"
                      name="full_name"
                      value={form.full_name}
                      onChange={handleChange}
                      className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:ring-2 focus:ring-orange-200 focus:border-orange-400"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Email
                    </label>
                    <input
                      type="email"
                      name="email"
                      value={form.email}
                      onChange={handleChange}
                      className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:ring-2 focus:ring-orange-200 focus:border-orange-400"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Phone Number
                    </label>
                    <input
                      type="text"
                      name="phone"
                      value={form.phone}
                      onChange={handleChange}
                      className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:ring-2 focus:ring-orange-200 focus:border-orange-400"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Date of Birth
                    </label>
                    <input
                      type="date"
                      name="date_of_birth"
                      value={form.date_of_birth}
                      onChange={handleChange}
                      className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:ring-2 focus:ring-orange-200 focus:border-orange-400"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Address
                    </label>
                    <textarea
                      name="address"
                      value={form.address}
                      onChange={handleChange}
                      rows={4}
                      className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:ring-2 focus:ring-orange-200 focus:border-orange-400 resize-none"
                    />
                  </div>

                  <div className="md:col-span-2 flex gap-4 pt-2">
                    <button
                      onClick={handleSave}
                      disabled={saving}
                      className="px-6 py-3 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-medium transition disabled:opacity-60"
                    >
                      {saving ? "Saving..." : "Save Changes"}
                    </button>

                    <button
                      onClick={handleCancel}
                      disabled={saving}
                      className="px-6 py-3 rounded-xl bg-slate-200 hover:bg-slate-300 text-gray-800 font-medium transition"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}