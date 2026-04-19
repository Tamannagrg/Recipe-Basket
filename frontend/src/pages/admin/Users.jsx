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
      setUsers(res.data || []);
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
        `http://localhost:8000/api/admin/users/search?query=${encodeURIComponent(
          trimmedSearch
        )}`
      );

      setUsers(res.data || []);
    } catch (err) {
      console.error("Search error:", err);
      setError("Failed to search users.");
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

      <div className="ml-64 h-screen flex flex-col p-6 md:p-8">
        <div className="shrink-0">
          <h1 className="text-4xl font-bold text-gray-800 mb-6">
            Users Management
          </h1>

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
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto">
          <div className="overflow-x-auto bg-white shadow-md rounded-lg">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-orange-100 sticky top-0 z-10">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">
                    ID
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">
                    Name
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">
                    Email
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-center text-xs font-medium text-gray-600 uppercase tracking-wider">
                    Action
                  </th>
                </tr>
              </thead>

              <tbody className="bg-white divide-y divide-gray-200">
                {loading ? (
                  <tr>
                    <td colSpan="5" className="px-6 py-4 text-center text-gray-500">
                      Loading users...
                    </td>
                  </tr>
                ) : users.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="px-6 py-4 text-center text-gray-500">
                      No users found.
                    </td>
                  </tr>
                ) : (
                  users.map((user) => {
                    const currentStatus = user.status?.toLowerCase();

                    return (
                      <tr key={user.user_id} className="hover:bg-orange-50">
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                          {user.user_id}
                        </td>

                        <td className="px-6 py-4 text-sm text-gray-700">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full overflow-hidden bg-orange-100 flex items-center justify-center border border-orange-200 shrink-0">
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

                            <span className="font-medium text-gray-800 whitespace-nowrap">
                              {user.full_name}
                            </span>
                          </div>
                        </td>

                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                          {user.email}
                        </td>

                        <td className="px-6 py-4 whitespace-nowrap text-sm">
                          <span
                            className={`px-3 py-1 rounded-full text-xs font-medium ${
                              currentStatus === "active"
                                ? "bg-green-100 text-green-700"
                                : "bg-red-100 text-red-700"
                            }`}
                          >
                            {currentStatus === "active" ? "Active" : "Inactive"}
                          </span>
                        </td>

                        <td className="px-6 py-4 whitespace-nowrap text-sm text-center">
                          <button
                            onClick={() => toggleStatus(user)}
                            disabled={actionLoadingId === user.user_id}
                            className={`px-4 py-2 rounded-lg text-white font-medium ${
                              currentStatus === "active"
                                ? "bg-red-400 hover:bg-red-600"
                                : "bg-[#53D769] hover:bg-green-600"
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
    </div>
  );
}