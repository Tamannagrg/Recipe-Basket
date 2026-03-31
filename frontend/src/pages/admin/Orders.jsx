import { useEffect, useState } from "react";
import axios from "axios";
import Sidebar from "./Sidebar";

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [expandedOrderId, setExpandedOrderId] = useState(null);
  const [orderDetails, setOrderDetails] = useState({});
  const [loading, setLoading] = useState(true);
  const [updatingOrderId, setUpdatingOrderId] = useState(null);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const res = await axios.get("http://localhost:8000/api/admin/orders");
      setOrders(res.data || []);
    } catch (err) {
      console.error("Error fetching admin orders:", err);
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
        const res = await axios.get(
          `http://localhost:8000/api/admin/orders/${order_id}`
        );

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

  const handleOrderStatusChange = async (order_id, newStatus) => {
    try {
      setUpdatingOrderId(order_id);

      await axios.put(
        `http://localhost:8000/api/admin/orders/${order_id}/status`,
        {
          order_status: newStatus,
        }
      );

      setOrders((prev) =>
        prev.map((order) =>
          order.order_id === order_id
            ? { ...order, order_status: newStatus }
            : order
        )
      );

      if (orderDetails[order_id]) {
        setOrderDetails((prev) => ({
          ...prev,
          [order_id]: {
            ...prev[order_id],
            order: {
              ...prev[order_id].order,
              order_status: newStatus,
            },
          },
        }));
      }
    } catch (err) {
      console.error("Error updating order status:", err);
      alert(err.response?.data?.error || "Failed to update order status");
    } finally {
      setUpdatingOrderId(null);
    }
  };

  const handlePaymentStatusChange = async (order_id, newStatus) => {
    try {
      setUpdatingOrderId(order_id);

      await axios.put(
        `http://localhost:8000/api/admin/orders/${order_id}/payment-status`,
        {
          payment_status: newStatus,
        }
      );

      setOrders((prev) =>
        prev.map((order) =>
          order.order_id === order_id
            ? { ...order, payment_status: newStatus }
            : order
        )
      );

      if (orderDetails[order_id]) {
        setOrderDetails((prev) => ({
          ...prev,
          [order_id]: {
            ...prev[order_id],
            order: {
              ...prev[order_id].order,
              payment_status: newStatus,
            },
          },
        }));
      }
    } catch (err) {
      console.error("Error updating payment status:", err);
      alert(err.response?.data?.error || "Failed to update payment status");
    } finally {
      setUpdatingOrderId(null);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString();
  };

  return (
    <div className="flex min-h-screen bg-gray-100">
      <Sidebar />

      <div className="flex-1 p-8 overflow-y-auto">
        <h1 className="text-2xl font-bold mb-6">Orders</h1>

        {loading ? (
          <div className="bg-white rounded-xl shadow p-6 text-gray-500">
            Loading orders...
          </div>
        ) : orders.length === 0 ? (
          <div className="bg-white rounded-xl shadow p-6 text-gray-500">
            No orders found.
          </div>
        ) : (
          <div className="space-y-5">
            {orders.map((order) => {
              const isExpanded = expandedOrderId === order.order_id;
              const details = orderDetails[order.order_id];

              return (
                <div
                  key={order.order_id}
                  className="bg-white rounded-2xl shadow border border-gray-100 overflow-hidden"
                >
                  {/* Top Summary */}
                  <div className="p-6">
                    <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-5">
                      <div>
                        <p className="text-sm text-gray-500">Order Number</p>
                        <p className="font-semibold">#{`ORD-${order.order_id.toString().padStart(5, "0")}`}</p>
                      </div>

                      <div>
                        <p className="text-sm text-gray-500">Customer</p>
                        <p className="font-medium">{order.customer_name}</p>
                      </div>

                      <div>
                        <p className="text-sm text-gray-500">Placed Date</p>
                        <p className="font-medium">{formatDate(order.created_at)}</p>
                      </div>

                      <div>
                        <p className="text-sm text-gray-500">Total Amount</p>
                        <p className="font-medium">
                          Rs. {Number(order.total_amount).toFixed(2)}
                        </p>
                      </div>

                      <div>
                        <p className="text-sm text-gray-500">Order Status</p>
                        <p className="font-medium">{order.order_status}</p>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-3 items-center">
                      <button
                        onClick={() => handleViewDetails(order.order_id)}
                        className="px-4 py-2 rounded-xl border border-gray-300 hover:bg-gray-50 text-sm font-medium"
                      >
                        {isExpanded ? "Hide Details" : "View Details"}
                      </button>

                      <div className="flex items-center gap-2">
                        <label className="text-sm text-gray-600">
                          Order Status:
                        </label>
                        <select
                          value={order.order_status}
                          onChange={(e) =>
                            handleOrderStatusChange(order.order_id, e.target.value)
                          }
                          disabled={updatingOrderId === order.order_id}
                          className="border rounded-lg px-3 py-2 text-sm"
                        >
                          <option value="Confirmed">Confirmed</option>
                          <option value="Preparing">Preparing</option>
                          <option value="Out for Delivery">Out for Delivery</option>
                          <option value="Delivered">Delivered</option>
                          <option value="Cancelled">Cancelled</option>
                        </select>
                      </div>

                      <div className="flex items-center gap-2">
                        <label className="text-sm text-gray-600">
                          Payment Status:
                        </label>
                        <select
                          value={order.payment_status}
                          onChange={(e) =>
                            handlePaymentStatusChange(order.order_id, e.target.value)
                          }
                          disabled={updatingOrderId === order.order_id}
                          className="border rounded-lg px-3 py-2 text-sm"
                        >
                          <option value="Pending">Pending</option>
                          <option value="Paid">Paid</option>
                          <option value="Failed">Failed</option>
                          <option value="Refunded">Refunded</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  {/* Expanded Details */}
                  {isExpanded && details && (
                    <div className="border-t bg-gray-50 p-6">
                      <h2 className="text-lg font-semibold mb-4">Order Details</h2>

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
                          <p className="text-sm text-gray-500">Customer Name</p>
                          <p className="font-medium">{details.order.customer_name}</p>
                        </div>

                        <div>
                          <p className="text-sm text-gray-500">Customer Email</p>
                          <p className="font-medium">{details.order.email}</p>
                        </div>

                        <div>
                          <p className="text-sm text-gray-500">Receiver Name</p>
                          <p className="font-medium">{details.order.full_name}</p>
                        </div>

                        <div>
                          <p className="text-sm text-gray-500">Phone Number</p>
                          <p className="font-medium">{details.order.phone}</p>
                        </div>

                        <div>
                          <p className="text-sm text-gray-500">Delivery Address</p>
                          <p className="font-medium">
                            {details.order.address}, {details.order.city}
                            {details.order.landmark
                              ? `, ${details.order.landmark}`
                              : ""}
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
                          <p className="text-sm text-gray-500">Total Amount</p>
                          <p className="font-semibold text-orange-600">
                            Rs. {Number(details.order.total_amount).toFixed(2)}
                          </p>
                        </div>
                      </div>

                      <div>
                        <h3 className="font-semibold mb-3">Order Items</h3>

                        <div className="space-y-3">
                          {details.items.map((item) => (
                            <div
                              key={item.order_item_id}
                              className="bg-white border rounded-xl p-4 flex justify-between items-start"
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
  );
}