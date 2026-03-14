import { useEffect, useState } from "react";
import axios from "axios";
import Sidebar from "./Sidebar";

export default function Users() {

  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false); // modal state
  const [selectedUser, setSelectedUser] = useState(null); // user to delete

  useEffect(() => {
    fetchUsers();
  }, []);


  const fetchUsers = async () => {

    const res = await axios.get(
      "http://localhost:8000/api/admin/users"
    );

    setUsers(res.data);
  };


  const searchUsers = async () => {

    if (!search) {
      fetchUsers();
      return;
    }

    const res = await axios.get(
      `http://localhost:8000/api/admin/users/search?query=${search}`
    );

    setUsers(res.data);
  };

  const toggleStatus = async (user) => {

    const currentStatus = user.status?.toLowerCase();
  
    const newStatus =
      currentStatus === "active"
        ? "inactive"
        : "active";
  
    await axios.put(
      `http://localhost:8000/api/admin/users/${user.user_id}/status`,
      { status: newStatus }
    );
  
    fetchUsers();
  };

  return (
      <div className="flex h-screen bg-yellow-45">
        <Sidebar />
        <div className="flex-1 p-8 overflow-y-auto">

          <h1 className="text-2xl font-bold mb-6">
            Users Management
          </h1>


          {/* Search */}

          <div className="flex gap-2 mb-4">

            <input
              type="text"
              placeholder="Search users..."
              className="border p-2 rounded w-64"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            <button
              onClick={searchUsers}
              className="bg-orange-500 text-white px-4 py-2 rounded"
            >
              Search
            </button>

          </div>


          {/* Users Table */}

          <table className="w-full bg-white shadow rounded">

            <thead>

              <tr className="border-b">

                <th className="p-3 text-right">ID</th>
                <th>Name</th>
                <th>Email</th>
                <th>Status</th>

              </tr>

            </thead>

            <tbody>

              {users.map((user) => (

                <tr key={user.user_id} className="border-b">

                  <td className="p-3">{user.user_id}</td>
                  <td>{user.full_name}</td>
                  <td>{user.email}</td>
                  <td>{user.status}</td>

                  <td>

                  <button
                    onClick={() => toggleStatus(user)}
                    className={`px-3 py-1 rounded text-white ${
                      user.status?.toLowerCase() === "active"
                        ? "bg-red-500"
                        : "bg-green-500"
                    }`}
                  >
                    {user.status?.toLowerCase() === "active" ? "Deactivate" : "Activate"}
                  </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {showModal && (
            <div className="fixed inset-0 backdrop-blur-sm flex justify-center items-center z-50">
              <div className="bg-white p-6 rounded shadow-lg w-96">
                
                <h2 className="text-xl font-semibold mb-4">Confirm Delete</h2>
                <p>Are you sure you want to delete <b>{selectedUser.full_name}</b>?</p>

                <div className="flex justify-end gap-4 mt-6">

                  <button
                    onClick={() => setShowModal(false)}
                    className="px-4 py-2 rounded border"
                  >
                    Cancel
                  </button>

                  <button
                    onClick={async () => {
                      await axios.delete(
                        `http://localhost:8000/api/admin/users/${selectedUser.user_id}`
                      );
                      fetchUsers();
                      setShowModal(false);
                    }}
                    className="px-4 py-2 rounded bg-red-500 text-white"
                  >
                    Delete
                  </button>

                </div>

              </div>
            </div>
          )}
        </div>
      </div>
  );
}