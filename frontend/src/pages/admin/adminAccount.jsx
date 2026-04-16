import { useState } from "react";
import Sidebar from "./Sidebar";

export default function AdminAccount({ setUser }) {
  const [editing, setEditing] = useState(false);

  const [form, setForm] = useState({
    fullName: "Ram Gurung",
    email: "ram@gmail.com",
    image: null,
  });

  const [preview, setPreview] = useState(
    "https://via.placeholder.com/120"
  );

  // Handle input change
  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // Handle image upload
  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setForm({ ...form, image: file });
      setPreview(URL.createObjectURL(file));
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Sidebar setUser={setUser} />

      <div className="ml-64 p-8">
        <h1 className="text-2xl font-semibold mb-6">Account Info</h1>

        <div className="bg-white p-6 rounded-xl shadow-sm">

          {/* VIEW MODE */}
          {!editing ? (
            <div className="flex items-center gap-6">
              
              {/* PROFILE IMAGE */}
              <img
                src={preview}
                alt="Profile"
                className="w-24 h-24 rounded-full object-cover border"
              />

              {/* INFO */}
              <div className="flex-1">
                <p className="text-lg font-medium">{form.fullName}</p>
                <p className="text-gray-600">{form.email}</p>

                <button
                  onClick={() => setEditing(true)}
                  className="mt-4 px-4 py-2 bg-orange-500 text-white rounded-lg"
                >
                  Edit
                </button>
              </div>
            </div>
          ) : (
            /* EDIT MODE */
            <div className="space-y-4">

              {/* IMAGE UPLOAD */}
              <div className="flex items-center gap-6">
                <img
                  src={preview}
                  alt="Preview"
                  className="w-24 h-24 rounded-full object-cover border"
                />

                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="border p-2 rounded"
                />
              </div>

              {/* NAME */}
              <input
                type="text"
                name="fullName"
                value={form.fullName}
                onChange={handleChange}
                className="w-full border p-2 rounded"
              />

              {/* EMAIL */}
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                className="w-full border p-2 rounded"
              />

              {/* BUTTONS */}
              <div className="flex gap-3">
                <button className="px-4 py-2 bg-orange-500 text-white rounded-lg">
                  Save
                </button>

                <button
                  onClick={() => setEditing(false)}
                  className="px-4 py-2 bg-gray-300 rounded-lg"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}