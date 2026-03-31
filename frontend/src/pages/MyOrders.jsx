import { useEffect, useState } from "react";
import axios from "axios";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { useNavigate } from "react-router-dom";

export default function MyOrders({ user, setUser }) {
  const navigate = useNavigate();

  const [orders, setOrders] = useState([]);
  const [expandedOrderId, setExpandedOrderId] = useState(null);
  const [orderDetails, setOrderDetails] = useState({});
  const [loading, setLoading] = useState(true);
  const [reorderingId, setReorderingId] = useState(null);

  useEffect(() => {
    if (!user) {
      navigate("/login");
      return;
    }

    fetchOrders();
  }, [user]);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const res = await axios.get(
        `http://localhost:8000/api/orders/user/${user.user_id}`
      );
      setOrders(res.data || []);
    } catch (err) {
      console.error("Error fetching orders:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleViewDetails = async (order_id) => {
    try {
      if (expandedOrderId === order_id) {
        setExpandedOrderId(null);
        return;
      }

      if (!orderDetails[order_id]) {
        const res = await axios.get(`http://localhost:8000/api/orders/${order_id}`);
        setOrderDetails((prev) => ({
          ...prev,
          [order_id]: res.data,
        }));
      }

      setExpandedOrderId(order_id);
    } catch (err) {
      console.error("Error fetching order details:", err);
      alert("Failed to fetch order details");
    }
  };

  const handleTrackOrder = (order) => {
    alert(`Current order status: ${order.order_status}`);
  };

  const handleReorder = async (order_id) => {
    try {
      setReorderingId(order_id);

      await axios.post(`http://localhost:8000/api/orders/${order_id}/reorder`, {
        user_id: user.user_id,
      });

      alert("Items added to cart successfully");
      navigate("/cart");
    } catch (err) {
      console.error("Error reordering:", err);
      alert(err.response?.data?.error || "Failed to reorder");
    } finally {
      setReorderingId(null);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString();
  };

  return (
    <>
      <Navbar user={user} setUser={setUser} />

      <div className="min-h-screen bg-gray-50">
        <div className="max-w-5xl mx-auto px-4 py-10">
          <h1 className="text-3xl font-bold text-gray-900 mb-8">My Orders</h1>

          {loading ? (
            <div className="py-20 text-center text-gray-500">
              Loading your orders...
            </div>
          ) : orders.length === 0 ? (
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-10 text-center">
              <h2 className="text-xl font-semibold text-gray-700">
                No orders yet
              </h2>
              <p className="text-gray-500 mt-2">
                You have not placed any orders yet.
              </p>
              <button
                onClick={() => navigate("/recipes")}
                className="mt-5 bg-orange-500 hover:bg-orange-600 text-white px-6 py-3 rounded-xl font-medium"
              >
                Browse Recipes
              </button>
            </div>
          ) : (
            <div className="space-y-5">
              {orders.map((order) => {
                const details = orderDetails[order.order_id];
                const isExpanded = expandedOrderId === order.order_id;

                return (
                  <div
                    key={order.order_id}
                    className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden"
                  >
                    {/* Order Summary */}
                    <div className="p-6">
                      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-5">
                        <div>
                          <p className="text-sm text-gray-500">Order Number</p>
                          <p className="font-semibold">#{`ORD-${order.order_id.toString().padStart(5, "0")}`}</p>
                        </div>

                        <div>
                          <p className="text-sm text-gray-500">Placed Date</p>
                          <p className="font-medium">{formatDate(order.created_at)}</p>
                        </div>

                        <div>
                          <p className="text-sm text-gray-500">Amount Paid</p>
                          <p className="font-medium">Rs. {Number(order.total_amount).toFixed(2)}</p>
                        </div>

                        <div>
                          <p className="text-sm text-gray-500">Order Status</p>
                          <p className="font-medium">{order.order_status}</p>
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-3">
                        <button
                          onClick={() => handleViewDetails(order.order_id)}
                          className="px-4 py-2 rounded-xl border border-gray-300 hover:bg-gray-50 text-sm font-medium"
                        >
                          {isExpanded ? "Hide Details" : "View Details"}
                        </button>

                        <button
                          onClick={() => handleTrackOrder(order)}
                          className="px-4 py-2 rounded-xl border border-blue-300 text-blue-600 hover:bg-blue-50 text-sm font-medium"
                        >
                          Track Order
                        </button>

                        <button
                          onClick={() => handleReorder(order.order_id)}
                          disabled={reorderingId === order.order_id}
                          className="px-4 py-2 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-sm font-medium disabled:opacity-60"
                        >
                          {reorderingId === order.order_id ? "Reordering..." : "Reorder"}
                        </button>
                      </div>
                    </div>

                    {/* Expandable Details */}
                    {isExpanded && details && (
                      <div className="border-t bg-gray-50 p-6">
                        <h3 className="text-lg font-semibold mb-4">Order Details</h3>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                          <div>
                            <p className="text-sm text-gray-500">Order Number</p>
                            <p className="font-medium">#{details.order.order_id}</p>
                          </div>

                          <div>
                            <p className="text-sm text-gray-500">Order Date & Time</p>
                            <p className="font-medium">
                              {formatDate(details.order.created_at)}
                            </p>
                          </div>

                          <div>
                            <p className="text-sm text-gray-500">Phone Number</p>
                            <p className="font-medium">{details.order.phone}</p>
                          </div>

                          <div>
                            <p className="text-sm text-gray-500">Delivery Address</p>
                            <p className="font-medium">
                              {details.order.address}, {details.order.city}
                              {details.order.landmark ? `, ${details.order.landmark}` : ""}
                            </p>
                          </div>

                          <div>
                            <p className="text-sm text-gray-500">Payment Method</p>
                            <p className="font-medium">{details.order.payment_method}</p>
                          </div>

                          <div>
                            <p className="text-sm text-gray-500">Payment Status</p>
                            <p className="font-medium">{details.order.payment_status}</p>
                          </div>

                          <div>
                            <p className="text-sm text-gray-500">Order Status</p>
                            <p className="font-medium">{details.order.order_status}</p>
                          </div>

                          <div>
                            <p className="text-sm text-gray-500">Subtotal</p>
                            <p className="font-medium">
                              Rs. {Number(details.order.subtotal).toFixed(2)}
                            </p>
                          </div>

                          <div>
                            <p className="text-sm text-gray-500">Delivery Charge</p>
                            <p className="font-medium">
                              Rs. {Number(details.order.delivery_charge).toFixed(2)}
                            </p>
                          </div>

                          <div>
                            <p className="text-sm text-gray-500">Total</p>
                            <p className="font-semibold text-orange-600">
                              Rs. {Number(details.order.total_amount).toFixed(2)}
                            </p>
                          </div>
                        </div>

                        <div>
                          <h4 className="font-semibold mb-3">Items</h4>
                          <div className="space-y-3">
                            {details.items.map((item) => (
                              <div
                                key={item.order_item_id}
                                className="flex justify-between items-start bg-white border rounded-xl p-4"
                              >
                                <div>
                                  <p className="font-medium">{item.ingredient_name}</p>
                                  <p className="text-sm text-gray-500">
                                    {item.brand_name} {item.weight ? `• ${item.weight}` : ""}
                                  </p>
                                  <p className="text-sm text-gray-500">
                                    Quantity: {item.quantity}
                                  </p>
                                  <p className="text-sm text-gray-500">
                                    Price each: Rs. {Number(item.price).toFixed(2)}
                                  </p>
                                </div>

                                <p className="font-semibold">
                                  Rs. {(Number(item.price) * Number(item.quantity)).toFixed(2)}
                                </p>
                              </div>
                            ))}
                          </div>
                        </div>

                        {details.order.delivery_note && (
                          <div className="mt-5">
                            <p className="text-sm text-gray-500">Delivery Note</p>
                            <p className="font-medium">{details.order.delivery_note}</p>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <Footer />
    </>
  );
}