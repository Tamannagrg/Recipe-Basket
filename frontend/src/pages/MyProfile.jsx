import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import axios from "axios";
import { FaUserCircle, FaEdit, FaPlus, FaEye, FaEyeSlash } from "react-icons/fa";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

function CustomModal({ isOpen, message, onClose, type = "info" }) {
  if (!isOpen) return null;

  const titleColor =
    type === "error" ? "text-red-600" : "text-green-600";

  const buttonColor =
    type === "error"
      ? "bg-red-500 hover:bg-red-600"
      : "bg-green-500 hover:bg-green-600";

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 px-4">
      <div className="bg-white rounded-xl shadow-xl p-6 w-full max-w-md">
        <h2 className={`text-xl font-bold mb-3 ${titleColor}`}>
          {type === "error" ? "Error" : "Success"}
        </h2>

        <p className="text-gray-700 mb-6">{message}</p>

        <div className="flex justify-end">
          <button
            onClick={onClose}
            className={`${buttonColor} text-white px-5 py-2 rounded-lg`}
          >
            OK
          </button>
        </div>
      </div>
    </div>
  );
}

export default function MyProfile({ user, setUser }) {
  const navigate = useNavigate();

  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  const [accountEdit, setAccountEdit] = useState(false);
  const [detailsEdit, setDetailsEdit] = useState(false);
  const [passwordEdit, setPasswordEdit] = useState(false);

  const [accountForm, setAccountForm] = useState({
    full_name: "",
    email: "",
    profile_image: null,
  });

  const [previewImage, setPreviewImage] = useState("");

  const [detailsForm, setDetailsForm] = useState({
    date_of_birth: "",
    phone: "",
    address: "",
  });

  const [passwordForm, setPasswordForm] = useState({
    current_password: "",
    new_password: "",
    confirm_password: "",
  });

  const [passwordErrors, setPasswordErrors] = useState({
    current_password: "",
    new_password: [],
    confirm_password: "",
    server: "",
  });

  const [passwordSuccess, setPasswordSuccess] = useState("");

  const [modal, setModal] = useState({
    open: false,
    message: "",
    type: "info",
  });

  const openModal = (message, type = "info") => {
    setModal({ open: true, message, type });
  };

  const closeModal = () => {
    setModal({ open: false, message: "", type: "info" });
  };

  useEffect(() => {
    if (!user) {
      navigate("/");
    }
  }, [user, navigate]);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const res = await axios.get("http://localhost:8000/api/profile/me", {
        withCredentials: true,
      });

      setProfile(res.data);

      setAccountForm({
        full_name: res.data.full_name || "",
        email: res.data.email || "",
        profile_image: null,
      });

      setDetailsForm({
        date_of_birth: res.data.date_of_birth
          ? res.data.date_of_birth.split("T")[0]
          : "",
        phone: res.data.phone || "",
        address: res.data.address || "",
      });

      setPreviewImage(
        res.data.profile_image
          ? `http://localhost:8000${res.data.profile_image}`
          : ""
      );
    } catch (err) {
      console.error("Failed to fetch profile:", err);
      openModal("Failed to load profile", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleAccountChange = (e) => {
    const { name, value } = e.target;
    setAccountForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  
    setAccountErrors((prev) => ({
      ...prev,
      [name]: "",
    }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setAccountForm((prev) => ({
        ...prev,
        profile_image: file,
      }));
      setPreviewImage(URL.createObjectURL(file));
    }
  };

  const handleDetailsChange = (e) => {
    const { name, value } = e.target;
    setDetailsForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handlePasswordChange = (e) => {
    const { name, value } = e.target;
  
    setPasswordForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  
    setPasswordErrors((prev) => ({
      ...prev,
      [name]: name === "new_password" ? [] : "",
      server: "",
    }));
  
    setPasswordSuccess("");
  };

  const [accountErrors, setAccountErrors] = useState({
    full_name: "",
    email: "",
  });

  const validateAccountForm = () => {
    const newErrors = {
      full_name: "",
      email: "",
    };
  
    // Full Name
    if (!accountForm.full_name.trim()) {
      newErrors.full_name = "Full name is required";
    } else if (accountForm.full_name.trim().length < 3) {
      newErrors.full_name = "Full name must be at least 3 characters long";
    }
  
    // Email
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!accountForm.email.trim()) {
      newErrors.email = "Email is required";
    } else if (!emailPattern.test(accountForm.email.trim())) {
      newErrors.email = "Please enter a valid email address";
    }
  
    setAccountErrors(newErrors);
  
    return !newErrors.full_name && !newErrors.email;
  };

  const handleAccountSave = async () => {
    const isValid = validateAccountForm();
    if (!isValid) return;

    try {
      const formData = new FormData();
      formData.append("full_name", accountForm.full_name);
      formData.append("email", accountForm.email);

      if (accountForm.profile_image) {
        formData.append("profile_image", accountForm.profile_image);
      }

      const res = await axios.put(
        "http://localhost:8000/api/profile/account",
        formData,
        {
          withCredentials: true,
        }
      );

      setProfile((prev) => ({
        ...prev,
        ...res.data.user,
      }));

      if (setUser) {
        setUser((prev) => ({
          ...prev,
          full_name: res.data.user.full_name,
          email: res.data.user.email,
        }));
      }

      setAccountEdit(false);
      fetchProfile();
      openModal("Account info updated successfully", "success");
    } catch (err) {
      console.error("Failed to update account info:", err);
      openModal(
        err.response?.data?.message || "Failed to update account info",
        "error"
      );
    }
  };

  const handleDetailsSave = async () => {
    try {
      const res = await axios.put(
        "http://localhost:8000/api/profile/details",
        detailsForm,
        {
          withCredentials: true,
        }
      );

      setProfile((prev) => ({
        ...prev,
        ...res.data.user,
      }));

      setDetailsEdit(false);
      fetchProfile();
      openModal("Details updated successfully", "success");
    } catch (err) {
      console.error("Failed to update details:", err);
      openModal(
        err.response?.data?.message || "Failed to update details",
        "error"
      );
    }
  };

  const validatePasswordForm = () => {
    const newErrors = {
      current_password: "",
      new_password: [],
      confirm_password: "",
      server: "",
    };
  
    // Current password
    if (!passwordForm.current_password.trim()) {
      newErrors.current_password = "Current password is required";
    }
  
    // New password
    if (!passwordForm.new_password.trim()) {
      newErrors.new_password = ["New password is required"];
    } else {
      if (passwordForm.new_password.length < 6) {
        newErrors.new_password.push("Must be at least 6 characters");
      }
  
      if (!/\d/.test(passwordForm.new_password)) {
        newErrors.new_password.push("Must include at least one number");
      }
  
      if (!/[!@#$%^&*(),.?":{}|<>_\-\\[\];'/+=`~]/.test(passwordForm.new_password)) {
        newErrors.new_password.push("Must include a special character");
      }
    }
  
    // Confirm password
    if (!passwordForm.confirm_password.trim()) {
      newErrors.confirm_password = "Confirm password is required";
    } else if (passwordForm.new_password !== passwordForm.confirm_password) {
      newErrors.confirm_password = "Passwords do not match";
    }
  
    setPasswordErrors(newErrors);
  
    return (
      !newErrors.current_password &&
      newErrors.new_password.length === 0 &&
      !newErrors.confirm_password
    );
  };

  const handlePasswordSave = async () => {
    const isValid = validatePasswordForm();
    if (!isValid) return;

    try {
      setPasswordErrors({
        current_password: "",
        new_password: [],
        confirm_password: "",
        server: "",
      });
      setPasswordSuccess("");

      const res = await axios.put(
        "http://localhost:8000/api/profile/password",
        passwordForm,
        {
          withCredentials: true,
        }
      );

      setPasswordForm({
        current_password: "",
        new_password: "",
        confirm_password: "",
      });

      openModal("Password changed successfully", "success");
      setPasswordEdit(false);
    } catch (err) {
      console.error("Failed to change password:", err);
      setPasswordErrors((prev) => ({
        ...prev,
        server: err.response?.data?.message || "Failed to change password",
      }));
    }
  };

  const cancelAccountEdit = () => {
    setAccountEdit(false);
    setAccountForm({
      full_name: profile?.full_name || "",
      email: profile?.email || "",
      profile_image: null,
    });
    setAccountErrors({
      full_name: "",
      email: "",
    });
    setPreviewImage(
      profile?.profile_image ? `http://localhost:8000${profile.profile_image}` : ""
    );
  };

  const cancelDetailsEdit = () => {
    setDetailsEdit(false);
    setDetailsForm({
      date_of_birth: profile?.date_of_birth
        ? profile.date_of_birth.split("T")[0]
        : "",
      phone: profile?.phone || "",
      address: profile?.address || "",
    });
  };

  const cancelPasswordEdit = () => {
    setPasswordEdit(false);
    setPasswordForm({
      current_password: "",
      new_password: "",
      confirm_password: "",
    });
    setPasswordErrors({
      current_password: "",
      new_password: [],
      confirm_password: "",
      server: "",
    });
    setPasswordSuccess("");
  };

  const [showPassword, setShowPassword] = useState({
    current: false,
    new: false,
    confirm: false,
  });

  const togglePassword = (field) => {
    setShowPassword((prev) => ({
      ...prev,
      [field]: !prev[field],
    }));
  };

  if (!user) return null;

  return (
    <>
      <Navbar user={user} setUser={setUser} />

      <div className="min-h-screen py-10 px-4">
        <div className="max-w-4xl mx-auto">
          {loading ? (
            <p className="text-center text-gray-600">Loading profile...</p>
          ) : (
            <div className="space-y-6">
              {/* Account Info */}
              <div className="bg-white rounded-2xl shadow-md p-6">
                <div className="flex justify-between items-center mb-5">
                  <h2 className="text-xl font-semibold text-gray-800">
                    Account Info
                  </h2>

                  {!accountEdit ? (
                    <button
                      onClick={() => setAccountEdit(true)}
                      className="flex items-center gap-2 text-orange-500 font-medium hover:text-orange-600"
                    >
                      <FaEdit />
                      Edit
                    </button>
                  ) : null}
                </div>

                <div className="flex flex-col md:flex-row gap-6 items-start">
                  <div className="w-28 h-28 rounded-full bg-orange-100 flex items-center justify-center overflow-hidden border border-orange-200">
                    {previewImage ? (
                      <img
                        src={previewImage}
                        alt="Profile"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <FaUserCircle className="text-7xl text-orange-300" />
                    )}
                  </div>

                  <div className="flex-1 w-full space-y-4">
                    {accountEdit && (
                      <div>
                        <label className="block text-sm font-medium text-gray-600 mb-1">
                          Profile Image
                        </label>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleImageChange}
                          className="w-full border rounded-lg p-2"
                        />
                      </div>
                    )}

                    <div>
                      <label className="block text-sm font-medium text-gray-600 mb-1">
                        Full Name
                      </label>
                      {accountEdit ? (
                        <>
                          <input
                            type="text"
                            name="full_name"
                            value={accountForm.full_name}
                            onChange={handleAccountChange}
                            className="w-full border rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-orange-300"
                          />
                          {accountErrors.full_name && (
                            <p className="text-red-500 text-sm mt-2">{accountErrors.full_name}</p>
                          )}
                        </>
                      ) : (
                        <p className="text-gray-800">{profile?.full_name}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-600 mb-1">
                        Email
                      </label>
                      {accountEdit ? (
                        <>
                          <input
                            type="email"
                            name="email"
                            value={accountForm.email}
                            onChange={handleAccountChange}
                            className="w-full border rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-orange-300"
                          />
                          {accountErrors.email && (
                            <p className="text-red-500 text-sm mt-2">{accountErrors.email}</p>
                          )}
                        </>
                      ) : (
                        <p className="text-gray-800">{profile?.email}</p>
                      )}
                    </div>

                    {accountEdit && (
                      <div className="flex gap-3 pt-2">
                        <button
                          onClick={handleAccountSave}
                          className="bg-orange-500 hover:bg-orange-600 text-white px-5 py-2 rounded-lg"
                        >
                          Save
                        </button>
                        <button
                          onClick={cancelAccountEdit}
                          className="bg-gray-200 hover:bg-gray-300 text-gray-800 px-5 py-2 rounded-lg"
                        >
                          Cancel
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Add Details */}
              <div className="bg-white rounded-2xl shadow-md p-6">
                <div className="flex justify-between items-center mb-5">
                  <h2 className="text-xl font-semibold text-gray-800">
                    Add Details
                  </h2>

                  {!detailsEdit ? (
                    <button
                      onClick={() => setDetailsEdit(true)}
                      className="flex items-center gap-2 text-orange-500 font-medium hover:text-orange-600"
                    >
                      <FaPlus />
                    </button>
                  ) : null}
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-600 mb-1">
                      Date of Birth
                    </label>
                    {detailsEdit ? (
                      <input
                        type="date"
                        name="date_of_birth"
                        value={detailsForm.date_of_birth}
                        onChange={handleDetailsChange}
                        className="w-full border rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-orange-300"
                      />
                    ) : (
                      <p className="text-gray-800">
                        {profile?.date_of_birth
                          ? profile.date_of_birth.split("T")[0]
                          : "Not added"}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-600 mb-1">
                      Phone
                    </label>
                    {detailsEdit ? (
                      <input
                        type="text"
                        name="phone"
                        value={detailsForm.phone}
                        onChange={handleDetailsChange}
                        placeholder="Enter your phone number"
                        className="w-full border rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-orange-300"
                      />
                    ) : (
                      <p className="text-gray-800">{profile?.phone || "Not added"}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-600 mb-1">
                      Address
                    </label>
                    {detailsEdit ? (
                      <textarea
                        name="address"
                        value={detailsForm.address}
                        onChange={handleDetailsChange}
                        placeholder="Enter your address"
                        rows="3"
                        className="w-full border rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-orange-300"
                      />
                    ) : (
                      <p className="text-gray-800 whitespace-pre-line">
                        {profile?.address || "Not added"}
                      </p>
                    )}
                  </div>

                  {detailsEdit && (
                    <div className="flex gap-3 pt-2">
                      <button
                        onClick={handleDetailsSave}
                        className="bg-orange-500 hover:bg-orange-600 text-white px-5 py-2 rounded-lg"
                      >
                        Save
                      </button>
                      <button
                        onClick={cancelDetailsEdit}
                        className="bg-gray-200 hover:bg-gray-300 text-gray-800 px-5 py-2 rounded-lg"
                      >
                        Cancel
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Change Password */}
              <div className="bg-white rounded-2xl shadow-md p-6">
                <div className="flex justify-between items-center mb-5">
                  <h2 className="text-xl font-semibold text-gray-800">
                    Change Password
                  </h2>

                  {!passwordEdit ? (
                    <button
                      onClick={() => setPasswordEdit(true)}
                      className="flex items-center gap-2 text-orange-500 font-medium hover:text-orange-600"
                    >
                      <FaEdit />
                      Edit
                    </button>
                  ) : null}
                </div>

                {passwordEdit ? (
                  <div className="space-y-4">
                    {/* Current Password */}
                    <div>
                      <label className="block text-sm font-medium text-gray-600 mb-1">
                        Current Password
                      </label>
                      <div className="relative">
                        <input
                          type={showPassword.current ? "text" : "password"}
                          name="current_password"
                          value={passwordForm.current_password}
                          onChange={handlePasswordChange}
                          className={`w-full border rounded-lg p-3 pr-10 focus:outline-none focus:ring-2 focus:ring-orange-300 ${
                            passwordErrors.current_password || passwordErrors.server
                              ? "border-red-500"
                              : "border-gray-300"
                          }`}
                        />

                        <span
                          onClick={() => togglePassword("current")}
                          className="absolute right-3 top-3 cursor-pointer text-gray-500"
                        >
                          {showPassword.current ? <FaEye /> : <FaEyeSlash />}
                        </span>
                      </div>

                      {passwordErrors.current_password && (
                        <p className="text-red-500 text-sm mt-2">
                          {passwordErrors.current_password}
                        </p>
                      )}

                      {passwordErrors.server && (
                        <p className="text-red-500 text-sm mt-2">
                          {passwordErrors.server}
                        </p>
                      )}
                    </div>

                    {/* New Password */}
                    <div>
                      <label className="block text-sm font-medium text-gray-600 mb-1">
                        New Password
                      </label>
                      <div className="relative">
                        <input
                          type={showPassword.new ? "text" : "password"}
                          name="new_password"
                          value={passwordForm.new_password}
                          onChange={handlePasswordChange}
                          className={`w-full border rounded-lg p-3 pr-10 focus:outline-none focus:ring-2 focus:ring-orange-300 ${
                            passwordErrors.new_password.length > 0
                              ? "border-red-500"
                              : "border-gray-300"
                          }`}
                        />

                        <span
                          onClick={() => togglePassword("new")}
                          className="absolute right-3 top-3 cursor-pointer text-gray-500"
                        >
                          {showPassword.new ? <FaEye /> : <FaEyeSlash />}
                        </span>
                      </div>

                      {passwordErrors.new_password.length > 0 && (
                        <ul className="text-red-500 text-sm mt-2 space-y-1">
                          {passwordErrors.new_password.map((err, index) => (
                            <li key={index}>• {err}</li>
                          ))}
                        </ul>
                      )}
                    </div>

                    {/* Confirm Password */}
                    <div>
                      <label className="block text-sm font-medium text-gray-600 mb-1">
                        Confirm Password
                      </label>
                      <div className="relative">
                        <input
                          type={showPassword.confirm ? "text" : "password"}
                          name="confirm_password"
                          value={passwordForm.confirm_password}
                          onChange={handlePasswordChange}
                          className={`w-full border rounded-lg p-3 pr-10 focus:outline-none focus:ring-2 focus:ring-orange-300 ${
                            passwordErrors.confirm_password
                              ? "border-red-500"
                              : "border-gray-300"
                          }`}
                        />

                        <span
                          onClick={() => togglePassword("confirm")}
                          className="absolute right-3 top-3 cursor-pointer text-gray-500"
                        >
                          {showPassword.confirm ? <FaEye /> : <FaEyeSlash />}
                        </span>
                      </div>

                      {passwordErrors.confirm_password && (
                        <p className="text-red-500 text-sm mt-2">
                          {passwordErrors.confirm_password}
                        </p>
                      )}
                    </div>

                    <div className="flex gap-3 pt-2">
                      <button
                        onClick={handlePasswordSave}
                        className="bg-orange-500 hover:bg-orange-600 text-white px-5 py-2 rounded-lg"
                      >
                        Save
                      </button>
                      <button
                        onClick={cancelPasswordEdit}
                        className="bg-gray-200 hover:bg-gray-300 text-gray-800 px-5 py-2 rounded-lg"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <p className="text-gray-500">Click edit to change your password.</p>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      <CustomModal
        isOpen={modal.open}
        message={modal.message}
        type={modal.type}
        onClose={closeModal}
      />

      <Footer />
    </>
  );
}