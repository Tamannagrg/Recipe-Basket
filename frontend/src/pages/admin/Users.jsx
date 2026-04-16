import { useEffect, useState } from "react";
import axios from "axios";
import { FaUserCircle } from "react-icons/fa";
import Sidebar from "./Sidebar";

export default function Users({ setUser }) {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [actionLoadingId, setActionLoadingId] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      setError("");

      const res = await axios.get("http://localhost:8000/api/admin/users");
      setUsers(res.data);
    } catch (err) {
      console.error("Error fetching users:", err);
      setError("Failed to load users.");
    } finally {
      setLoading(false);
    }
  };

  const searchUsers = async () => {
    try {
      const trimmedSearch = search.trim();

      if (!trimmedSearch) {
        fetchUsers();
        return;
      }

      const res = await axios.get(
        `http://localhost:8000/api/admin/users/search?query=${encodeURIComponent(trimmedSearch)}`
      );

      setUsers(res.data);
    } catch (err) {
      console.error("Search error:", err);
    }
  };

  const toggleStatus = async (user) => {
    try {
      setActionLoadingId(user.user_id);
      setError("");

      const currentStatus = user.status?.toLowerCase();
      const newStatus = currentStatus === "active" ? "inactive" : "active";

      await axios.put(
        `http://localhost:8000/api/admin/users/${user.user_id}/status`,
        { status: newStatus }
      );

      setUsers((prevUsers) =>
        prevUsers.map((u) =>
          u.user_id === user.user_id ? { ...u, status: newStatus } : u
        )
      );
    } catch (err) {
      console.error("Error updating status:", err);
      setError("Failed to update user status.");
    } finally {
      setActionLoadingId(null);
    }
  };

  return (
    <div className="min-h-screen">
      <Sidebar setUser={setUser} />

      <div className="ml-64 h-screen overflow-y-auto p-6 md:p-8">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-4xl font-bold text-gray-800">Users Management</h1>
        </div>

        <div className="flex flex-wrap gap-3 mb-6">
          <input
            type="text"
            placeholder="Search users..."
            className="border p-2 rounded w-64"
            value={search}
            onChange={(e) => {
              const value = e.target.value;
              setSearch(value);

              if (value.trim() === "") {
                fetchUsers();
              }
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                searchUsers();
              }
            }}
          />

          <button
            onClick={searchUsers}
            className="bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-lg"
          >
            Search
          </button>
        </div>

        {error && (
          <div className="mb-4 rounded-lg bg-red-100 text-red-700 px-4 py-3">
            {error}
          </div>
        )}

        <div className="bg-white shadow-md rounded-xl overflow-hidden">
          <table className="w-full">
            <thead className="bg-orange-100 text-gray-700">
              <tr>
                <th className="p-4 text-left">ID</th>
                <th className="p-4 text-left">Name</th>
                <th className="p-4 text-left">Email</th>
                <th className="p-4 text-left">Status</th>
                <th className="p-4 text-center">Action</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="5" className="p-6 text-center text-gray-500">
                    Loading users...
                  </td>
                </tr>
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan="5" className="p-6 text-center text-gray-500">
                    No users found.
                  </td>
                </tr>
              ) : (
                users.map((user) => {
                  const currentStatus = user.status?.toLowerCase();

                  return (
                    <tr
                      key={user.user_id}
                      className="border-t hover:bg-orange-50 transition"
                    >
                      <td className="p-4">{user.user_id}</td>

                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full overflow-hidden bg-orange-100 flex items-center justify-center border border-orange-200">
                            {user.profile_image ? (
                              <img
                                src={`http://localhost:8000${user.profile_image}`}
                                alt={user.full_name}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <FaUserCircle className="text-2xl text-orange-300" />
                            )}
                          </div>

                          <span className="font-medium text-gray-800">
                            {user.full_name}
                          </span>
                        </div>
                      </td>

                      <td className="p-4">{user.email}</td>

                      <td className="p-4">
                        <span
                          className={`px-3 py-1 rounded-full text-sm font-medium ${
                            currentStatus === "active"
                              ? "bg-green-100 text-green-700"
                              : "bg-red-100 text-red-700"
                          }`}
                        >
                          {currentStatus === "active" ? "Active" : "Inactive"}
                        </span>
                      </td>

                      <td className="p-4 text-center">
                        <button
                          onClick={() => toggleStatus(user)}
                          disabled={actionLoadingId === user.user_id}
                          className={`px-4 py-2 rounded-lg text-white font-medium ${
                            currentStatus === "active"
                              ? "bg-red-500 hover:bg-red-600"
                              : "bg-green-500 hover:bg-green-600"
                          } disabled:opacity-50 disabled:cursor-not-allowed`}
                        >
                          {actionLoadingId === user.user_id
                            ? "Updating..."
                            : currentStatus === "active"
                            ? "Deactivate"
                            : "Activate"}
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}