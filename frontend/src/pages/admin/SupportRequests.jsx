import { useEffect, useState } from "react";
import axios from "axios";
import Sidebar from "./Sidebar";

export default function SupportRequests({ setUser }) {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMessages();
  }, []);

  const fetchMessages = async () => {
    try {
      setLoading(true);
      const res = await axios.get("http://localhost:8000/api/admin/contact-messages", {
        withCredentials: true,
      });
      setMessages(res.data || []);
    } catch (err) {
      console.error("Error fetching messages:", err);
    } finally {
      setLoading(false);
    }
  };

  const markAsRead = async (id) => {
    try {
      await axios.put(
        `http://localhost:8000/api/admin/contact-messages/${id}/read`,
        {},
        { withCredentials: true }
      );

      setMessages((prev) =>
        prev.map((msg) =>
          msg.message_id === id ? { ...msg, is_read: true } : msg
        )
      );
    } catch (err) {
      console.error("Error marking as read:", err);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Sidebar setUser={setUser} />

      <div className="ml-64 p-8">
        <h1 className="text-2xl font-bold mb-6">Contact Messages</h1>

        {loading ? (
          <p>Loading...</p>
        ) : messages.length === 0 ? (
          <p>No contact messages found.</p>
        ) : (
          <div className="space-y-4">
            {messages.map((msg) => (
              <div
                key={msg.message_id}
                className="bg-white rounded-xl shadow p-5 border"
              >
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h2 className="text-lg font-semibold">{msg.full_name}</h2>
                    <p className="text-sm text-gray-500">{msg.email}</p>
                  </div>

                  <div className="text-right">
                    <p className="text-sm text-gray-500">
                      {new Date(msg.created_at).toLocaleString()}
                    </p>
                    <span
                      className={`inline-block mt-2 px-3 py-1 text-xs rounded-full ${
                        msg.is_read
                          ? "bg-green-100 text-green-700"
                          : "bg-orange-100 text-orange-700"
                      }`}
                    >
                      {msg.is_read ? "Read" : "Unread"}
                    </span>
                  </div>
                </div>

                <p className="font-medium mb-2">
                  Subject: {msg.subject || "No Subject"}
                </p>

                <p className="text-gray-700 whitespace-pre-line mb-4">
                  {msg.message}
                </p>

                {!msg.is_read && (
                  <button
                    onClick={() => markAsRead(msg.message_id)}
                    className="bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-lg"
                  >
                    Mark as Read
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}