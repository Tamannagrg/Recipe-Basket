import { useEffect, useState } from "react";
import axios from "axios";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { useNavigate, useLocation } from "react-router-dom";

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

export default function MyOrders({ user, setUser }) {
  const navigate = useNavigate();
  const location = useLocation();

  const priorityCancelledOrderIds =
    location.state?.priorityCancelledOrderIds || [];

  const autoExpandOrderId = location.state?.autoExpandOrderId || null;

  const [orders, setOrders] = useState([]);
  const [expandedOrderId, setExpandedOrderId] = useState(null);
  const [orderDetails, setOrderDetails] = useState({});
  const [loading, setLoading] = useState(true);
  const [reorderingId, setReorderingId] = useState(null);
  const [retryingPaymentId, setRetryingPaymentId] = useState(null);
  const [esewaFields, setEsewaFields] = useState(null);

  const [cancelModalOpen, setCancelModalOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [cancelLoading, setCancelLoading] = useState(false);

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

      const fetchedOrders = res.data || [];

      const sortedOrders = [...fetchedOrders].sort((a, b) => {
        const aPriority = priorityCancelledOrderIds.includes(a.order_id) ? 1 : 0;
        const bPriority = priorityCancelledOrderIds.includes(b.order_id) ? 1 : 0;

        if (aPriority !== bPriority) {
          return bPriority - aPriority;
        }

        return new Date(b.created_at) - new Date(a.created_at);
      });

      setOrders(sortedOrders);
    } catch (err) {
      console.error("Error fetching orders:", err);
    } finally {
      setLoading(false);
    }
  };

  const fetchOrderDetailsAndExpand = async (order_id) => {
    try {
      const res = await axios.get(`http://localhost:8000/api/orders/${order_id}`);

      setOrderDetails((prev) => ({
        ...prev,
        [order_id]: res.data,
      }));

      setExpandedOrderId(order_id);
    } catch (err) {
      console.error("Error fetching priority order details:", err);
    }
  };

  useEffect(() => {
    if (
      !loading &&
      autoExpandOrderId &&
      orders.length > 0 &&
      !orderDetails[autoExpandOrderId]
    ) {
      fetchOrderDetailsAndExpand(autoExpandOrderId);
    }
  }, [loading, autoExpandOrderId, orders]);

  const handleViewDetails = async (order_id) => {
    try {
      if (expandedOrderId === order_id) {
        setExpandedOrderId(null);
        return;
      }

      const res = await axios.get(`http://localhost:8000/api/orders/${order_id}`);

      setOrderDetails((prev) => ({
        ...prev,
        [order_id]: res.data,
      }));

      setExpandedOrderId(order_id);
    } catch (err) {
      console.error("Error fetching order details:", err);
      openModal("Failed to fetch order details", "error");
    }
  };

  const handleTrackOrder = (order) => {
    openModal(`Current order status: ${order.order_status}`, "info");
  };

  const handleReorder = async (order_id) => {
    try {
      setReorderingId(order_id);

      await axios.post(`http://localhost:8000/api/orders/${order_id}/reorder`, {
        user_id: user.user_id,
      });

      openModal("Items added to cart successfully", "success");
      navigate("/cart");
    } catch (err) {
      console.error("Error reordering:", err);
      openModal(err.response?.data?.error || "Failed to reorder", "error");
    } finally {
      setReorderingId(null);
    }
  };

  const canCustomerCancel = (order_status) => {
    return ["Placed", "Confirmed", "Pending Payment", "Payment Failed"].includes(
      order_status
    );
  };

  useEffect(() => {
    if (esewaFields) {
      document.getElementById("esewa-retry-form")?.submit();
    }
  }, [esewaFields]);

  const canRetryPayment = (order) => {
    return (
      order.payment_method === "eSewa" &&
      ["Pending", "Failed"].includes(order.payment_status) &&
      ["Pending Payment", "Payment Failed"].includes(order.order_status)
    );
  };

  const handleRetryPayment = async (order_id) => {
    try {
      setRetryingPaymentId(order_id);

      const res = await axios.post("http://localhost:8000/api/esewa/retry", {
        order_id,
        user_id: user.user_id,
      });

      setEsewaFields(res.data);
    } catch (err) {
      console.error("Error retrying payment:", err);
      openModal(
        err.response?.data?.error || "Failed to retry payment",
        "error"
      );
    } finally {
      setRetryingPaymentId(null);
    }
  };

  const getCannotCancelMessage = (order_status) => {
    switch (order_status) {
      case "Preparing":
        return "Your order is already being prepared, so it cannot be cancelled now.";
      case "Out for Delivery":
        return "Your order is already out for delivery, so it cannot be cancelled now.";
      case "Delivered":
        return "Your order has already been delivered, so it cannot be cancelled now.";
      case "Cancelled":
        return "This order has already been cancelled.";
      default:
        return "This order cannot be cancelled now.";
    }
  };

  const handleCancelClick = (order) => {
    if (!canCustomerCancel(order.order_status)) {
      openModal(getCannotCancelMessage(order.order_status), "error");
      return;
    }

    setSelectedOrder(order);
    setCancelModalOpen(true);
  };

  const handleConfirmCancel = async () => {
    if (!selectedOrder) return;

    try {
      setCancelLoading(true);

      const res = await axios.put(
        `http://localhost:8000/api/orders/${selectedOrder.order_id}/cancel`,
        {
          user_id: user.user_id,
        }
      );

      const updatedOrder = res.data.order;

      setOrders((prev) =>
        prev.map((order) =>
          order.order_id === selectedOrder.order_id ? updatedOrder : order
        )
      );

      if (orderDetails[selectedOrder.order_id]) {
        setOrderDetails((prev) => ({
          ...prev,
          [selectedOrder.order_id]: {
            ...prev[selectedOrder.order_id],
            order: updatedOrder,
          },
        }));
      }

      setCancelModalOpen(false);
      setSelectedOrder(null);

      openModal("Order cancelled successfully", "success");
    } catch (err) {
      console.error("Error cancelling order:", err);
      openModal(err.response?.data?.error || "Failed to cancel order", "error");
    } finally {
      setCancelLoading(false);
    }
  };

  const handleCloseModal = () => {
    if (cancelLoading) return;
    setCancelModalOpen(false);
    setSelectedOrder(null);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString();
  };

  return (
    <>
      <Navbar user={user} setUser={setUser} />

      {esewaFields && (
        <form
          id="esewa-retry-form"
          method="POST"
          action="https://rc-epay.esewa.com.np/api/epay/main/v2/form"
          style={{ display: "none" }}
        >
          <input type="hidden" name="amount" value={esewaFields.amount} />
          <input type="hidden" name="tax_amount" value={esewaFields.tax_amount} />
          <input
            type="hidden"
            name="total_amount"
            value={esewaFields.total_amount}
          />
          <input
            type="hidden"
            name="transaction_uuid"
            value={esewaFields.transaction_uuid}
          />
          <input
            type="hidden"
            name="product_code"
            value={esewaFields.product_code}
          />
          <input
            type="hidden"
            name="product_service_charge"
            value={esewaFields.product_service_charge}
          />
          <input
            type="hidden"
            name="product_delivery_charge"
            value={esewaFields.product_delivery_charge}
          />
          <input
            type="hidden"
            name="success_url"
            value={esewaFields.success_url}
          />
          <input
            type="hidden"
            name="failure_url"
            value={esewaFields.failure_url}
          />
          <input
            type="hidden"
            name="signed_field_names"
            value={esewaFields.signed_field_names}
          />
          <input
            type="hidden"
            name="signature"
            value={esewaFields.signature}
          />
        </form>
      )}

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
                    <div className="p-6">
                      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-5">
                        <div>
                          <p className="text-sm text-gray-500">Order Number</p>
                          <p className="font-semibold">
                            #{`ORD-${order.order_id.toString().padStart(5, "0")}`}
                          </p>
                        </div>

                        <div>
                          <p className="text-sm text-gray-500">Placed Date</p>
                          <p className="font-medium">{formatDate(order.created_at)}</p>
                        </div>

                        <div>
                          <p className="text-sm text-gray-500">Amount Paid</p>
                          <p className="font-medium">
                            Rs. {Number(order.total_amount).toFixed(2)}
                          </p>
                        </div>

                        <div>
                          <p className="text-sm text-gray-500">Order Status</p>
                          <p
                            className={`font-medium ${
                              order.order_status === "Cancelled"
                                ? "text-red-600"
                                : order.order_status === "Payment Failed"
                                ? "text-red-600"
                                : order.order_status === "Pending Payment"
                                ? "text-yellow-600"
                                : "text-gray-900"
                            }`}
                          >
                            {order.order_status}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-3">
                        <button
                          onClick={() => handleViewDetails(order.order_id)}
                          className="px-4 py-2 rounded-xl border border-gray-300 hover:bg-gray-50 text-sm font-medium"
                        >
                          {isExpanded ? "Hide Details" : "View Details"}
                        </button>

                        {canRetryPayment(order) ? (
                          <button
                            onClick={() => handleRetryPayment(order.order_id)}
                            disabled={retryingPaymentId === order.order_id}
                            className="px-4 py-2 rounded-xl bg-green-600 hover:bg-green-700 text-white text-sm font-medium disabled:opacity-60"
                          >
                            {retryingPaymentId === order.order_id
                              ? "Redirecting..."
                              : "Retry Payment"}
                          </button>
                        ) : (
                          <>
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
                              {reorderingId === order.order_id
                                ? "Reordering..."
                                : "Reorder"}
                            </button>
                          </>
                        )}

                        {canCustomerCancel(order.order_status) && (
                          <button
                            onClick={() => handleCancelClick(order)}
                            className="px-4 py-2 rounded-xl border border-red-300 text-red-600 hover:bg-red-50 text-sm font-medium"
                          >
                            Cancel Order
                          </button>
                        )}
                      </div>
                    </div>

                    {isExpanded && details && (
                      <div className="border-t bg-gray-50 p-6">
                        <h3 className="text-lg font-semibold mb-4">Order Details</h3>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                          <div>
                            <p className="text-sm text-gray-500">Order Number</p>
                            <p className="font-medium">
                              #{`ORD-${details.order.order_id
                                .toString()
                                .padStart(5, "0")}`}
                            </p>
                          </div>

                          <div>
                            <p className="text-sm text-gray-500">
                              Order Date & Time
                            </p>
                            <p className="font-medium">
                              {formatDate(details.order.created_at)}
                            </p>
                          </div>

                          {details.order.order_status === "Pending Payment" && (
                            <div className="mb-6 bg-yellow-50 border border-yellow-200 rounded-xl p-4">
                              <p className="text-sm text-yellow-700 font-medium">
                                Payment is still pending for this order.
                              </p>
                              <p className="text-sm text-yellow-600 mt-1">
                                Please complete the payment to place this order
                                successfully.
                              </p>
                            </div>
                          )}

                          {details.order.order_status === "Payment Failed" && (
                            <div className="mb-6 bg-red-50 border border-red-200 rounded-xl p-4">
                              <p className="text-sm text-red-700 font-medium">
                                Payment failed for this order.
                              </p>
                              <p className="text-sm text-red-600 mt-1">
                                You can retry payment for this same order without
                                creating a new one.
                              </p>
                            </div>
                          )}

                          {details.order.order_status === "Cancelled" && (
                            <div className="mb-6 bg-red-50 border border-red-200 rounded-xl p-4">
                              <p className="text-sm text-red-700 font-medium">
                                Your order has been cancelled
                              </p>

                              {details.order.cancel_reason && (
                                <p className="text-sm text-red-600 mt-1">
                                  Reason: {details.order.cancel_reason}
                                </p>
                              )}

                              {details.order.cancelled_at && (
                                <p className="text-xs text-red-500 mt-1">
                                  Cancelled on:{" "}
                                  {new Date(
                                    details.order.cancelled_at
                                  ).toLocaleString()}
                                </p>
                              )}
                            </div>
                          )}

                          <div>
                            <p className="text-sm text-gray-500">Phone Number</p>
                            <p className="font-medium">{details.order.phone}</p>
                          </div>

                          <div>
                            <p className="text-sm text-gray-500">
                              Delivery Address
                            </p>
                            <p className="font-medium">
                              {details.order.address}, {details.order.city}
                              {details.order.landmark
                                ? `, ${details.order.landmark}`
                                : ""}
                            </p>
                          </div>

                          <div>
                            <p className="text-sm text-gray-500">
                              Payment Method
                            </p>
                            <p className="font-medium">
                              {details.order.payment_method}
                            </p>
                          </div>

                          <div>
                            <p className="text-sm text-gray-500">
                              Payment Status
                            </p>
                            <p className="font-medium">
                              {details.order.payment_status}
                            </p>
                          </div>

                          <div>
                            <p className="text-sm text-gray-500">Order Status</p>
                            <p className="font-medium">
                              {details.order.order_status}
                            </p>
                          </div>

                          <div>
                            <p className="text-sm text-gray-500">Subtotal</p>
                            <p className="font-medium">
                              Rs. {Number(details.order.subtotal).toFixed(2)}
                            </p>
                          </div>

                          <div>
                            <p className="text-sm text-gray-500">
                              Delivery Charge
                            </p>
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
                                  <p className="font-medium">
                                    {item.ingredient_name}
                                  </p>
                                  <p className="text-sm text-gray-500">
                                    {item.brand_name}{" "}
                                    {item.weight ? `• ${item.weight}` : ""}
                                  </p>
                                  <p className="text-sm text-gray-500">
                                    Quantity: {item.quantity}
                                  </p>
                                  <p className="text-sm text-gray-500">
                                    Price each: Rs.{" "}
                                    {Number(item.price).toFixed(2)}
                                  </p>
                                </div>

                                <p className="font-semibold">
                                  Rs.{" "}
                                  {(
                                    Number(item.price) * Number(item.quantity)
                                  ).toFixed(2)}
                                </p>
                              </div>
                            ))}
                          </div>
                        </div>

                        {details.order.delivery_note && (
                          <div className="mt-5">
                            <p className="text-sm text-gray-500">
                              Delivery Note
                            </p>
                            <p className="font-medium">
                              {details.order.delivery_note}
                            </p>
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

      {cancelModalOpen && selectedOrder && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-xl p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-3">
              Cancel Order
            </h2>

            <p className="text-gray-600 mb-6">
              Are you sure you want to cancel order{" "}
              <span className="font-semibold">
                #{`ORD-${selectedOrder.order_id.toString().padStart(5, "0")}`}
              </span>
              ?
            </p>

            <div className="flex justify-end gap-3">
              <button
                onClick={handleCloseModal}
                disabled={cancelLoading}
                className="px-4 py-2 rounded-xl border border-gray-300 text-gray-700 hover:bg-gray-50"
              >
                No, Keep Order
              </button>

              <button
                onClick={handleConfirmCancel}
                disabled={cancelLoading}
                className="px-4 py-2 rounded-xl bg-red-500 text-white hover:bg-red-600 disabled:opacity-60"
              >
                {cancelLoading ? "Cancelling..." : "Yes, Cancel Order"}
              </button>
            </div>
          </div>
        </div>
      )}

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