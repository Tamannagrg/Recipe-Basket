import { useEffect, useState } from "react";
import axios from "axios";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { FaArrowLeft } from "react-icons/fa";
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

export default function OrderDetails({ setUser }) {
  const { order_id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  const [details, setDetails] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updatingOrderId, setUpdatingOrderId] = useState(null);

  const [cancelModalOpen, setCancelModalOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState("");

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
    fetchOrderDetails();
  }, [order_id]);

  const fetchOrderDetails = async () => {
    try {
      setLoading(true);
      const res = await axios.get(
        `http://localhost:8000/api/admin/orders/${order_id}`
      );
      setDetails(res.data);
    } catch (err) {
      console.error("Error fetching order details:", err);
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

  const formatDate = (dateString) => new Date(dateString).toLocaleString();

  const formatOrderNumber = (id) => `ORD-${id.toString().padStart(5, "0")}`;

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

  const handleBack = () => {
    navigate("/admin/orders", {
      state: location.state,
    });
  };

  const handleOrderStatusChange = async (newStatus) => {
    if (!details || newStatus === details.order.order_status) return;

    if (newStatus === "Cancelled") {
      setCancelReason("");
      setCancelModalOpen(true);
      return;
    }

    try {
      setUpdatingOrderId(details.order.order_id);

      const res = await axios.put(
        `http://localhost:8000/api/admin/orders/${details.order.order_id}/status`,
        {
          order_status: newStatus,
        }
      );

      const updatedOrder = res.data.order;

      setDetails((prev) => ({
        ...prev,
        order: {
          ...prev.order,
          ...updatedOrder,
        },
      }));

      if (
        newStatus === "Delivered" &&
        details.order.payment_method === "COD"
      ) {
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
    if (!details) return;

    if (!cancelReason.trim()) {
      openInfoModal(
        "Missing Reason",
        "Please enter a cancellation reason",
        "error"
      );
      return;
    }

    try {
      setUpdatingOrderId(details.order.order_id);

      const res = await axios.put(
        `http://localhost:8000/api/admin/orders/${details.order.order_id}/status`,
        {
          order_status: "Cancelled",
          cancel_reason: cancelReason.trim(),
        }
      );

      const updatedOrder = res.data.order;

      setDetails((prev) => ({
        ...prev,
        order: {
          ...prev.order,
          ...updatedOrder,
        },
      }));

      setCancelModalOpen(false);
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
    setCancelReason("");
  };

  if (loading) {
    return (
      <div className="flex min-h-screen bg-slate-100">
        <Sidebar setUser={setUser} />
        <div className="flex-1 p-8 text-slate-500">Loading order details...</div>
      </div>
    );
  }

  if (!details) {
    return (
      <div className="flex min-h-screen bg-slate-100">
        <Sidebar setUser={setUser} />
        <div className="flex-1 p-8 text-slate-500">Order not found.</div>
      </div>
    );
  }

  const allowedStatuses = getAllowedNextStatuses(details.order);

  return (
    <div className="min-h-screen">
      <Sidebar setUser={setUser} />

      <div className="ml-64 h-screen overflow-y-auto p-6 md:p-8">
        <button
          type="button"
          onClick={handleBack}
          className="p-2 rounded-full hover:bg-orange-100 text-gray-600 hover:text-orange-500 transition"
        >
          <FaArrowLeft className="text-base" />
        </button>

        <div className="m-15 mt-5">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 mb-6">
            <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
              <div>
                <h1 className="text-2xl font-bold text-slate-900">
                  Order #{formatOrderNumber(details.order.order_id)}
                </h1>
                <p className="text-slate-500 mt-1">
                  Placed on {formatDate(details.order.created_at)}
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <div className="space-y-2">
                  <p className="text-xs font-medium text-slate-500">
                    Order Status
                  </p>
                  <span
                    className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold ${getStatusBadge(
                      details.order.order_status
                    )}`}
                  >
                    {details.order.order_status}
                  </span>
                </div>

                <div className="space-y-2">
                  <p className="text-xs font-medium text-slate-500">
                    Payment Status
                  </p>
                  <span
                    className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold ${getStatusBadge(
                      details.order.payment_status
                    )}`}
                  >
                    {details.order.payment_status}
                  </span>
                </div>

                <div className="min-w-[220px]">
                  <label className="block text-xs font-medium text-slate-500 mb-2">
                    Update Order Status
                  </label>
                  <select
                    value={details.order.order_status}
                    onChange={(e) => handleOrderStatusChange(e.target.value)}
                    disabled={
                      updatingOrderId === details.order.order_id ||
                      allowedStatuses.length === 0
                    }
                    className="w-full border border-slate-300 rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-orange-500 bg-white disabled:bg-slate-100"
                  >
                    <option value={details.order.order_status}>
                      {details.order.order_status}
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

          {details.order.order_status === "Cancelled" && (
            <div className="mb-6 bg-red-50 border border-red-200 rounded-2xl p-4">
              <p className="text-sm text-red-700 font-semibold">
                This order has been cancelled.
              </p>

              {details.order.cancel_reason && (
                <p className="text-sm text-red-600 mt-2">
                  Reason: {details.order.cancel_reason}
                </p>
              )}

              {details.order.cancelled_by && (
                <p className="text-sm text-red-600 mt-1">
                  Cancelled by: {details.order.cancelled_by}
                </p>
              )}

              {details.order.cancelled_at && (
                <p className="text-sm text-red-600 mt-1">
                  Cancelled at: {formatDate(details.order.cancelled_at)}
                </p>
              )}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 mb-6">
            <div className="bg-white rounded-xl border border-slate-200 p-4">
              <p className="text-sm text-slate-500">Customer Name</p>
              <p className="font-medium text-slate-900 mt-1">
                {details.order.customer_name}
              </p>
            </div>

            <div className="bg-white rounded-xl border border-slate-200 p-4">
              <p className="text-sm text-slate-500">Customer Email</p>
              <p className="font-medium text-slate-900 mt-1">
                {details.order.email}
              </p>
            </div>

            <div className="bg-white rounded-xl border border-slate-200 p-4">
              <p className="text-sm text-slate-500">Receiver Name</p>
              <p className="font-medium text-slate-900 mt-1">
                {details.order.full_name}
              </p>
            </div>

            <div className="bg-white rounded-xl border border-slate-200 p-4">
              <p className="text-sm text-slate-500">Phone Number</p>
              <p className="font-medium text-slate-900 mt-1">
                {details.order.phone}
              </p>
            </div>

            <div className="bg-white rounded-xl border border-slate-200 p-4">
              <p className="text-sm text-slate-500">Payment Method</p>
              <p className="font-medium text-slate-900 mt-1">
                {details.order.payment_method}
              </p>
            </div>

            <div className="bg-white rounded-xl border border-slate-200 p-4">
              <p className="text-sm text-slate-500">Order Date</p>
              <p className="font-medium text-slate-900 mt-1">
                {formatDate(details.order.created_at)}
              </p>
            </div>

            <div className="bg-white rounded-xl border border-slate-200 p-4 md:col-span-2 xl:col-span-3">
              <p className="text-sm text-slate-500">Delivery Address</p>
              <p className="font-medium text-slate-900 mt-1">
                {details.order.address}, {details.order.city}
                {details.order.landmark ? `, ${details.order.landmark}` : ""}
              </p>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-5 mb-6">
            <h2 className="text-lg font-semibold text-slate-900 mb-4">
              Order Items
            </h2>

            <div className="space-y-3">
              {details.items.map((item) => (
                <div
                  key={item.order_item_id}
                  className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-3 border border-slate-200 rounded-xl p-4"
                >
                  <div>
                    <p className="font-medium text-slate-900">
                      {item.ingredient_name}
                    </p>
                    <p className="text-sm text-slate-500 mt-1">
                      {item.brand_name} {item.weight ? `• ${item.weight}` : ""}
                    </p>
                    <p className="text-sm text-slate-500 mt-1">
                      Quantity: {item.quantity}
                    </p>
                    <p className="text-sm text-slate-500 mt-1">
                      Price each: Rs. {Number(item.price).toFixed(2)}
                    </p>
                  </div>

                  <p className="font-semibold text-slate-900">
                    Rs. {(Number(item.price) * Number(item.quantity)).toFixed(2)}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white rounded-xl border border-slate-200 p-4">
              <p className="text-sm text-slate-500">Subtotal</p>
              <p className="font-semibold text-slate-900 mt-1">
                Rs. {Number(details.order.subtotal).toFixed(2)}
              </p>
            </div>

            <div className="bg-white rounded-xl border border-slate-200 p-4">
              <p className="text-sm text-slate-500">Delivery Charge</p>
              <p className="font-semibold text-slate-900 mt-1">
                Rs. {Number(details.order.delivery_charge).toFixed(2)}
              </p>
            </div>

            <div className="bg-white rounded-xl border border-slate-200 p-4">
              <p className="text-sm text-slate-500">Total Amount</p>
              <p className="font-semibold text-orange-600 mt-1">
                Rs. {Number(details.order.total_amount).toFixed(2)}
              </p>
            </div>
          </div>

          {details.order.delivery_note && (
            <div className="mt-6 bg-white rounded-xl border border-slate-200 p-4">
              <p className="text-sm text-slate-500">Delivery Note</p>
              <p className="font-medium text-slate-900 mt-1">
                {details.order.delivery_note}
              </p>
            </div>
          )}
        </div>
      </div>

      {cancelModalOpen && details && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-xl p-6">
            <h2 className="text-xl font-bold text-slate-900 mb-3">
              Cancel Order
            </h2>

            <p className="text-slate-600 mb-4">
              Are you sure you want to cancel order{" "}
              <span className="font-semibold">
                #{formatOrderNumber(details.order.order_id)}
              </span>
              ?
            </p>

            {details.order.payment_status === "Paid" && (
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
                disabled={updatingOrderId === details.order.order_id}
                className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-50"
              >
                Close
              </button>

              <button
                onClick={handleConfirmCancel}
                disabled={updatingOrderId === details.order.order_id}
                className="px-4 py-2 rounded-xl bg-red-500 text-white hover:bg-red-600 disabled:opacity-60"
              >
                {updatingOrderId === details.order.order_id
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