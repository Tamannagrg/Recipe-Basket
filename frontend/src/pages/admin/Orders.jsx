import { useEffect, useState } from "react";
import axios from "axios";
import { useLocation, useNavigate } from "react-router-dom";
import Sidebar from "./Sidebar";

function CustomModal({
  isOpen,
  title,
  message,
  type = "info",
  onClose,
  onConfirm,
  confirmText = "OK",
  cancelText = "Cancel",
  showCancel = false,
}) {
  if (!isOpen) return null;

  const titleColor =
    type === "error"
      ? "text-red-600"
      : type === "warning"
      ? "text-orange-600"
      : "text-gray-800";

  const confirmBtnClass =
    type === "error"
      ? "bg-red-600 hover:bg-red-700"
      : type === "warning"
      ? "bg-orange-500 hover:bg-orange-600"
      : "bg-green-600 hover:bg-green-700";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
      <div className="w-full max-w-md rounded-2xl bg-white shadow-2xl p-6">
        <h2 className={`text-xl font-bold mb-3 ${titleColor}`}>{title}</h2>
        <p className="text-gray-700 leading-6 mb-6">{message}</p>

        <div className="flex justify-end gap-3">
          {showCancel && (
            <button
              onClick={onClose}
              className="px-5 py-2.5 rounded-lg bg-gray-200 hover:bg-gray-300 text-gray-800"
            >
              {cancelText}
            </button>
          )}

          <button
            onClick={onConfirm || onClose}
            className={`px-5 py-2.5 rounded-lg text-white ${confirmBtnClass}`}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function Orders({ setUser }) {
  const navigate = useNavigate();
  const location = useLocation();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingOrderId, setUpdatingOrderId] = useState(null);

  const [cancelModalOpen, setCancelModalOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [cancelReason, setCancelReason] = useState("");

  const [topTab, setTopTab] = useState(location.state?.topTab || "All Orders");
  const [searchTerm, setSearchTerm] = useState(location.state?.searchTerm || "");
  const [paymentFilter, setPaymentFilter] = useState(
    location.state?.paymentFilter || "All"
  );
  const [dateFilter, setDateFilter] = useState(
    location.state?.dateFilter || "All Time"
  );

  const [modal, setModal] = useState({
    isOpen: false,
    title: "",
    message: "",
    type: "info",
    showCancel: false,
    confirmText: "OK",
    cancelText: "Cancel",
    onConfirm: null,
  });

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

  const openInfoModal = (title, message, type = "info") => {
    setModal({
      isOpen: true,
      title,
      message,
      type,
      showCancel: false,
      confirmText: "OK",
      cancelText: "Cancel",
      onConfirm: null,
    });
  };

  const closeInfoModal = () => {
    setModal((prev) => ({
      ...prev,
      isOpen: false,
      onConfirm: null,
    }));
  };

  const getAllowedNextStatuses = (order) => {
    if (order.payment_status === "Refunded") {
      return [];
    }

    const flow = {
      Placed: ["Confirmed", "Cancelled"],
      Confirmed: ["Preparing", "Cancelled"],
      Preparing: ["Out for Delivery", "Cancelled"],
      "Out for Delivery": ["Delivered"],
      Delivered: [],
      Cancelled: [],
    };

    return flow[order.order_status] || [];
  };

  const handleOrderStatusChange = async (order, newStatus) => {
    if (newStatus === order.order_status) return;

    if (newStatus === "Cancelled") {
      setSelectedOrder(order);
      setCancelReason("");
      setCancelModalOpen(true);
      return;
    }

    try {
      setUpdatingOrderId(order.order_id);

      const res = await axios.put(
        `http://localhost:8000/api/admin/orders/${order.order_id}/status`,
        {
          order_status: newStatus,
        }
      );

      const updatedOrder = res.data.order;

      setOrders((prev) =>
        prev.map((item) =>
          item.order_id === order.order_id ? { ...item, ...updatedOrder } : item
        )
      );

      if (newStatus === "Delivered" && order.payment_method === "COD") {
        openInfoModal(
          "Success",
          "Order delivered successfully. Payment status has been updated to Paid for COD.",
          "info"
        );
      }
    } catch (err) {
      console.error("Error updating order status:", err);
      openInfoModal(
        "Update Failed",
        err.response?.data?.error || "Failed to update order status",
        "error"
      );
    } finally {
      setUpdatingOrderId(null);
    }
  };

  const handleConfirmCancel = async () => {
    if (!selectedOrder) return;

    if (!cancelReason.trim()) {
      openInfoModal(
        "Missing Reason",
        "Please enter a cancellation reason",
        "error"
      );
      return;
    }

    try {
      setUpdatingOrderId(selectedOrder.order_id);

      const res = await axios.put(
        `http://localhost:8000/api/admin/orders/${selectedOrder.order_id}/status`,
        {
          order_status: "Cancelled",
          cancel_reason: cancelReason.trim(),
        }
      );

      const updatedOrder = res.data.order;

      setOrders((prev) =>
        prev.map((item) =>
          item.order_id === selectedOrder.order_id
            ? { ...item, ...updatedOrder }
            : item
        )
      );

      setCancelModalOpen(false);
      setSelectedOrder(null);
      setCancelReason("");

      if (updatedOrder.payment_status === "Refunded") {
        openInfoModal(
          "Success",
          "Order cancelled and payment status updated to Refunded.",
          "info"
        );
      } else {
        openInfoModal("Success", "Order cancelled successfully.", "info");
      }
    } catch (err) {
      console.error("Error cancelling order:", err);
      openInfoModal(
        "Cancellation Failed",
        err.response?.data?.error || "Failed to cancel order",
        "error"
      );
    } finally {
      setUpdatingOrderId(null);
    }
  };

  const handleCloseCancelModal = () => {
    if (updatingOrderId) return;
    setCancelModalOpen(false);
    setSelectedOrder(null);
    setCancelReason("");
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString();
  };

  const formatOrderNumber = (orderId) => {
    return `ORD-${orderId.toString().padStart(5, "0")}`;
  };

  const getStatusBadge = (status) => {
    const styles = {
      Placed: "bg-slate-100 text-slate-700 border-slate-200",
      Confirmed: "bg-blue-50 text-blue-700 border-blue-200",
      Preparing: "bg-amber-50 text-amber-700 border-amber-200",
      "Out for Delivery": "bg-violet-50 text-violet-700 border-violet-200",
      Delivered: "bg-emerald-50 text-emerald-700 border-emerald-200",
      Cancelled: "bg-red-50 text-red-700 border-red-200",
      Pending: "bg-yellow-50 text-yellow-700 border-yellow-200",
      Paid: "bg-emerald-50 text-emerald-700 border-emerald-200",
      Refunded: "bg-rose-50 text-rose-700 border-rose-200",
    };

    return styles[status] || "bg-gray-50 text-gray-700 border-gray-200";
  };

  const isToday = (dateString) => {
    const orderDate = new Date(dateString);
    const today = new Date();

    return (
      orderDate.getDate() === today.getDate() &&
      orderDate.getMonth() === today.getMonth() &&
      orderDate.getFullYear() === today.getFullYear()
    );
  };

  const isThisWeek = (dateString) => {
    const orderDate = new Date(dateString);
    const today = new Date();

    const startOfWeek = new Date(today);
    const day = today.getDay();
    startOfWeek.setDate(today.getDate() - day);
    startOfWeek.setHours(0, 0, 0, 0);

    const endOfWeek = new Date(startOfWeek);
    endOfWeek.setDate(startOfWeek.getDate() + 7);

    return orderDate >= startOfWeek && orderDate < endOfWeek;
  };

  const isThisMonth = (dateString) => {
    const orderDate = new Date(dateString);
    const today = new Date();

    return (
      orderDate.getMonth() === today.getMonth() &&
      orderDate.getFullYear() === today.getFullYear()
    );
  };

  const matchesTopTab = (order) => {
    switch (topTab) {
      case "All Orders":
        return true;
      case "New Orders":
        return ["Placed", "Confirmed"].includes(order.order_status);
      case "Completed Orders":
        return order.order_status === "Delivered";
      case "Cancelled Orders":
        return order.order_status === "Cancelled";
      case "Pending Orders":
        return ["Preparing", "Out for Delivery"].includes(order.order_status);
      default:
        return true;
    }
  };

  const matchesPaymentFilter = (order) => {
    if (paymentFilter === "All") return true;
    return order.payment_status === paymentFilter;
  };

  const matchesDateFilter = (order) => {
    switch (dateFilter) {
      case "All Time":
        return true;
      case "Today":
        return isToday(order.created_at);
      case "This Week":
        return isThisWeek(order.created_at);
      case "This Month":
        return isThisMonth(order.created_at);
      default:
        return true;
    }
  };

  const matchesSearch = (order) => {
    if (!searchTerm.trim()) return true;

    const term = searchTerm.toLowerCase().trim();
    const orderNumber = formatOrderNumber(order.order_id).toLowerCase();
    const customerName = (order.customer_name || "").toLowerCase();
    const receiverName = (order.full_name || "").toLowerCase();
    const email = (order.email || "").toLowerCase();

    return (
      orderNumber.includes(term) ||
      customerName.includes(term) ||
      receiverName.includes(term) ||
      email.includes(term)
    );
  };

  const filteredOrders = orders.filter(
    (order) =>
      matchesTopTab(order) &&
      matchesSearch(order) &&
      matchesPaymentFilter(order) &&
      matchesDateFilter(order)
  );

  const handleResetFilters = () => {
    setTopTab("All Orders");
    setSearchTerm("");
    setPaymentFilter("All");
    setDateFilter("All Time");
  };

  const tabCounts = {
    "All Orders": orders.length,
    "New Orders": orders.filter((o) =>
      ["Placed", "Confirmed"].includes(o.order_status)
    ).length,
    "Completed Orders": orders.filter(
      (o) => o.order_status === "Delivered"
    ).length,
    "Cancelled Orders": orders.filter(
      (o) => o.order_status === "Cancelled"
    ).length,
    "Pending Orders": orders.filter((o) =>
      ["Preparing", "Out for Delivery"].includes(o.order_status)
    ).length,
  };

  const handleViewDetails = (order_id) => {
    navigate(`/admin/orders/${order_id}`, {
      state: {
        topTab,
        searchTerm,
        paymentFilter,
        dateFilter,
      },
    });
  };

  return (
    <div className="min-h-screen">
      <Sidebar setUser={setUser} />

      <div className="ml-64 h-screen overflow-y-auto p-6 md:p-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-slate-900">Orders</h1>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 mb-6 overflow-x-auto">
          <div className="flex min-w-max">
            {[
              "All Orders",
              "New Orders",
              "Completed Orders",
              "Cancelled Orders",
              "Pending Orders",
            ].map((tab) => (
              <button
                key={tab}
                onClick={() => setTopTab(tab)}
                className={`relative px-6 py-4 text-sm font-medium whitespace-nowrap transition ${
                  topTab === tab
                    ? "text-orange-600"
                    : "text-slate-500 hover:text-orange-600"
                }`}
              >
                {tab} ({tabCounts[tab]})
                {topTab === tab && (
                  <span className="absolute left-0 bottom-0 h-[3px] w-full bg-orange-600 rounded-full" />
                )}
              </button>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-slate-900">Filters</h2>
            <button
              onClick={handleResetFilters}
              className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50 text-sm font-medium"
            >
              Reset Filters
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Search
              </label>
              <input
                type="text"
                placeholder="Order no., customer, email"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full border border-slate-300 rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-orange-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Payment Filter
              </label>
              <select
                value={paymentFilter}
                onChange={(e) => setPaymentFilter(e.target.value)}
                className="w-full border border-slate-300 rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-orange-500 bg-white"
              >
                <option value="All">All</option>
                <option value="Pending">Pending</option>
                <option value="Paid">Paid</option>
                <option value="Refunded">Refunded</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Date Filter
              </label>
              <select
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
                className="w-full border border-slate-300 rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-orange-500 bg-white"
              >
                <option value="All Time">All Time</option>
                <option value="Today">Today</option>
                <option value="This Week">This Week</option>
                <option value="This Month">This Month</option>
              </select>
            </div>
          </div>

          <div className="mt-4 text-sm text-slate-500">
            Showing{" "}
            <span className="font-semibold text-slate-700">
              {filteredOrders.length}
            </span>{" "}
            of{" "}
            <span className="font-semibold text-slate-700">{orders.length}</span>{" "}
            orders
          </div>
        </div>

        {loading ? (
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8 text-slate-500">
            Loading orders...
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8 text-slate-500">
            No orders found for the selected filters.
          </div>
        ) : (
          <div className="space-y-5">
            {filteredOrders.map((order) => {
              const allowedStatuses = getAllowedNextStatuses(order);

              return (
                <div
                  key={order.order_id}
                  className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden"
                >
                  <div className="p-6">
                    <div className="flex flex-col xl:flex-row xl:items-start xl:justify-between gap-5">
                      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4 flex-1">
                        <div>
                          <p className="text-sm text-slate-500">Order Number</p>
                          <p className="font-semibold text-slate-900 mt-1">
                            #{formatOrderNumber(order.order_id)}
                          </p>
                        </div>

                        <div>
                          <p className="text-sm text-slate-500">Customer</p>
                          <p className="font-medium text-slate-900 mt-1">
                            {order.customer_name}
                          </p>
                          <p className="text-xs text-slate-500 mt-1">
                            {order.email}
                          </p>
                        </div>

                        <div>
                          <p className="text-sm text-slate-500">Placed Date</p>
                          <p className="font-medium text-slate-900 mt-1">
                            {formatDate(order.created_at)}
                          </p>
                        </div>

                        <div>
                          <p className="text-sm text-slate-500">Total Amount</p>
                          <p className="font-semibold text-slate-900 mt-1">
                            Rs. {Number(order.total_amount).toFixed(2)}
                          </p>
                        </div>

                        <div className="space-y-2">
                          <div>
                            <p className="text-sm text-slate-500 mb-1">
                              Order Status
                            </p>
                            <span
                              className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold ${getStatusBadge(
                                order.order_status
                              )}`}
                            >
                              {order.order_status}
                            </span>
                          </div>

                          <div>
                            <p className="text-sm text-slate-500 mb-1">
                              Payment Status
                            </p>
                            <span
                              className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold ${getStatusBadge(
                                order.payment_status
                              )}`}
                            >
                              {order.payment_status}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-col sm:flex-row xl:flex-col gap-3 xl:min-w-[240px]">
                        <button
                          onClick={() => handleViewDetails(order.order_id)}
                          className="px-4 py-3 rounded-xl border border-slate-300 hover:bg-slate-50 text-sm font-medium text-slate-700"
                        >
                          View Details
                        </button>

                        <div>
                          <label className="block text-xs font-medium text-slate-500 mb-2">
                            Update Order Status
                          </label>
                          <select
                            value={order.order_status}
                            onChange={(e) =>
                              handleOrderStatusChange(order, e.target.value)
                            }
                            disabled={
                              updatingOrderId === order.order_id ||
                              allowedStatuses.length === 0
                            }
                            className="w-full border border-slate-300 rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-orange-500 bg-white disabled:bg-slate-100"
                          >
                            <option value={order.order_status}>
                              {order.order_status}
                            </option>
                            {allowedStatuses.map((status) => (
                              <option key={status} value={status}>
                                {status}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {cancelModalOpen && selectedOrder && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-xl p-6">
            <h2 className="text-xl font-bold text-slate-900 mb-3">
              Cancel Order
            </h2>

            <p className="text-slate-600 mb-4">
              Are you sure you want to cancel order{" "}
              <span className="font-semibold">
                #{formatOrderNumber(selectedOrder.order_id)}
              </span>
              ?
            </p>

            {selectedOrder.payment_status === "Paid" && (
              <div className="mb-4 bg-yellow-50 border border-yellow-200 rounded-xl p-3 text-sm text-yellow-800">
                This order has already been paid. If you cancel it, the payment
                status will automatically become{" "}
                <span className="font-semibold">Refunded</span>.
              </div>
            )}

            <div className="mb-5">
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Cancellation Reason
              </label>
              <textarea
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                rows="4"
                placeholder="Enter the reason for cancelling this order"
                className="w-full border border-slate-300 rounded-xl p-3 outline-none focus:ring-2 focus:ring-orange-500"
              />
            </div>

            <div className="flex justify-end gap-3">
              <button
                onClick={handleCloseCancelModal}
                disabled={updatingOrderId === selectedOrder.order_id}
                className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-50"
              >
                Close
              </button>

              <button
                onClick={handleConfirmCancel}
                disabled={updatingOrderId === selectedOrder.order_id}
                className="px-4 py-2 rounded-xl bg-red-500 text-white hover:bg-red-600 disabled:opacity-60"
              >
                {updatingOrderId === selectedOrder.order_id
                  ? "Cancelling..."
                  : "Confirm Cancellation"}
              </button>
            </div>
          </div>
        </div>
      )}

      <CustomModal
        isOpen={modal.isOpen}
        title={modal.title}
        message={modal.message}
        type={modal.type}
        onClose={closeInfoModal}
        onConfirm={modal.onConfirm}
        confirmText={modal.confirmText}
        cancelText={modal.cancelText}
        showCancel={modal.showCancel}
      />
    </div>
  );
}