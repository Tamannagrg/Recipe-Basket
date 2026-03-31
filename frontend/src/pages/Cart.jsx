import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

// Switch Modal
function SwitchModal({ item, onClose, onSwitch }) {
  const [options, setOptions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios
      .get(
        `http://localhost:8000/api/products/by-ingredient/${encodeURIComponent(
          item.ingredient_name
        )}`
      )
      .then((res) => {
        setOptions(res.data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [item.ingredient_name]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md mx-4 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b">
          <div>
            <h3 className="text-lg font-semibold text-gray-800">
              Switch Product
            </h3>
            <p className="text-sm text-gray-500">{item.ingredient_name}</p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition text-2xl leading-none"
          >
            &times;
          </button>
        </div>

        {/* Options */}
        <div className="p-4 max-h-80 overflow-y-auto space-y-2">
          {loading ? (
            <p className="text-center text-gray-400 py-8">
              Loading options...
            </p>
          ) : options.length === 0 ? (
            <p className="text-center text-gray-400 py-8">
              No other options available
            </p>
          ) : (
            options.map((opt) => {
              const isCurrent = opt.product_id === item.product_id;
              return (
                <button
                  key={opt.product_id}
                  onClick={() => !isCurrent && onSwitch(opt.product_id)}
                  disabled={isCurrent}
                  className={`w-full flex items-center justify-between px-4 py-3 rounded-xl border transition ${
                    isCurrent
                      ? "border-orange-400 bg-orange-50 cursor-default"
                      : "border-gray-200 hover:border-orange-300 hover:bg-orange-50 cursor-pointer"
                  }`}
                >
                  <div className="text-left">
                    <p className="font-medium text-gray-800">{opt.brand_name}</p>
                    <p className="text-sm text-gray-500">{opt.weight}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-gray-800">
                      Rs. {opt.price}
                    </p>
                    {isCurrent && (
                      <span className="text-xs text-orange-500 font-medium">
                        Current
                      </span>
                    )}
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}

// Cart Item Row 
function CartItemRow({ item, onIncrease, onDecrease, onRemove, onSwitch }) {
  const isInactive = !item.is_active || item.quantity === 0;

  const isOutOfStock = item.stock === 0;
  const noAlternative = item.noAlternative;

  return (
    <div
      className={`flex items-center gap-4 px-4 py-4 rounded-xl border transition ${
        isInactive
          ? "border-dashed border-gray-200 bg-gray-50 opacity-60"
          : "border-gray-100 bg-white hover:shadow-sm"
      }`}
    >
      {/* Ingredient Info */}
      <div className="flex-1 min-w-0">
        <p className="font-medium text-gray-800 truncate">
          {item.ingredient_name}
        </p>
        {!isInactive && (
          <p className="text-sm text-gray-500">
            {item.brand_name} · {item.weight}
          </p>
        )}
        {isInactive && (
          <p className="text-xs text-gray-400 mt-0.5">Removed from cart</p>
        )}
      </div>

      {/* Price */}
      {!isInactive && (
        <div className="text-right shrink-0">
          <p className="font-semibold text-gray-800">
            Rs. {(item.price * item.quantity).toFixed(2)}
          </p>
          <p className="text-xs text-gray-400">
            Rs. {item.price} each
          </p>
        </div>
      )}

      {/* Controls */}
      <div className="flex items-center gap-2 shrink-0">
        {isInactive ? (
          /* Re-add button */
          <button
            onClick={() => onIncrease(item.cart_item_id)}
            title="Add back to cart"
            className="w-8 h-8 rounded-full bg-orange-100 hover:bg-orange-200 text-orange-600 font-bold flex items-center justify-center text-lg transition"
          >
            +
          </button>
        ) : isOutOfStock ? (
          // 🟡 CASE 2: OUT OF STOCK BUT CAN SWITCH
          <>
            <span className="text-red-500 text-sm">Out of stock</span>
      
            <button
              onClick={() => onSwitch(item)}
              title="Switch product"
              className="w-8 h-8 rounded-lg border border-gray-200 hover:bg-blue-50 hover:border-blue-300 flex items-center justify-center"
            >
              <svg
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4"
                />
              </svg>
            </button>
          </>
        ) : (
          <>
            {/* Quantity controls */}
            <div className="flex items-center border border-gray-200 rounded-lg overflow-hidden">
              <button
                onClick={() => onDecrease(item.cart_item_id)}
                className="w-8 h-8 flex items-center justify-center text-gray-500 hover:bg-gray-100 transition text-lg font-bold"
              >
                −
              </button>
              <span className="w-8 text-center text-sm font-semibold text-gray-700">
                {item.quantity}
              </span>
              <button
                onClick={() => onIncrease(item.cart_item_id)}
                className="w-8 h-8 flex items-center justify-center text-gray-500 hover:bg-gray-100 transition text-lg font-bold"
              >
                +
              </button>
            </div>

            {/* Switch */}
            <button
              onClick={() => onSwitch(item)}
              title="Switch product"
              className="w-8 h-8 rounded-lg border border-gray-200 hover:bg-blue-50 hover:border-blue-300 text-gray-500 hover:text-blue-500 flex items-center justify-center transition"
            >
              <svg
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4"
                />
              </svg>
            </button>

            {/* Remove */}
            <button
              onClick={() => onRemove(item.cart_item_id)}
              title="Remove item"
              className="w-8 h-8 rounded-lg border border-gray-200 hover:bg-red-50 hover:border-red-300 text-gray-400 hover:text-red-500 flex items-center justify-center transition"
            >
              <svg
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                />
              </svg>
            </button>
          </>
        )}
      </div>
    </div>
  );
}

// Main Cart Page
export default function CartPage({ user, setUser }) {
  const navigate = useNavigate();

  const [cartId, setCartId] = useState(null);
  const [items, setItems] = useState([]);
  const [totalPrice, setTotalPrice] = useState(0);
  const [loading, setLoading] = useState(true);
  const [switchingItem, setSwitchingItem] = useState(null);

  const [cartRefreshTrigger, setCartRefreshTrigger] = useState(0);

  const handleClearCart = async () => {
    try {
      await axios.post("http://localhost:8000/api/cart/clear", {
        cart_id: cartId,
      });
  
      // Refresh UI immediately
      setItems([]);
      setTotalPrice(0);
  
      setCartRefreshTrigger(prev => prev + 1);
  
    } catch (err) {
      console.error("Error clearing cart:", err);
    }
  };

  // Fetch cart
  const fetchCart = async () => {
    try {
      const user_id = user?.user_id || 1;

      // Get/create cart
      const cartRes = await axios.post("http://localhost:8000/api/cart", {
        user_id,
      });
      const cid = Number(cartRes.data.cart_id);
      console.log("Cart ID (fetch):", cid);
      setCartId(cid);

      // Fetch items
      const res = await axios.get(`http://localhost:8000/api/cart/${cid}`);

      // Mark is_active from the API response (we need to re-fetch is_active)
      // The GET /cart/:id endpoint currently strips is_active — let's handle both cases
      setItems(res.data.items || []);
      setTotalPrice(res.data.total_price || 0);
    } catch (err) {
      console.error("Error fetching cart:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCart();
  }, [user]);

  // Handlers
  const handleIncrease = async (cart_item_id) => {
    try {
      await axios.post("http://localhost:8000/api/cart/increase", {
        cart_item_id,
        amount: 1,
      });

      setCartRefreshTrigger(prev => prev + 1);
      fetchCart();
    } catch (err) {
      if (err.response?.data?.error === "Not enough stock available") {
        alert("Sorry, no more stock available for this item.");
      }
    }
  };

  const handleDecrease = async (cart_item_id) => {
    try {
      await axios.post("http://localhost:8000/api/cart/decrease", {
        cart_item_id,
        amount: 1,
      });

      setCartRefreshTrigger(prev => prev - 1);
      fetchCart();
    } catch (err) {
      console.error("Decrease error:", err);
    }
  };

  const handleRemove = async (cart_item_id) => {
    try {
      setItems(prevItems => {
        const updated = prevItems.map(item =>
          item.cart_item_id === cart_item_id
            ? { ...item, is_active: false, quantity: 0 }
            : item
        );
  
        // ✅ calculate total safely here
        const newTotal = updated
          .filter(item => item.is_active && item.quantity > 0)
          .reduce((sum, item) => sum + item.price * item.quantity, 0);
  
        setTotalPrice(newTotal);
  
        return updated;
      });
  
      // ✅ trigger navbar
      setCartRefreshTrigger(prev => prev + 1);
  
      // ✅ backend
      await axios.post("http://localhost:8000/api/cart/remove", {
        cart_item_id,
      });
  
    } catch (err) {
      console.error("Remove error:", err);
    }
  };

  const handleSwitch = async (new_product_id) => {
    if (!switchingItem) return;
    try {
      await axios.post("http://localhost:8000/api/cart/switch", {
        cart_item_id: switchingItem.cart_item_id,
        new_product_id,
      });
      setSwitchingItem(null);

      setCartRefreshTrigger(prev => prev - 1);
      fetchCart();
    } catch (err) {
      console.error("Switch error:", err);
    }
  };

  //  Derived state 
  const activeItems = items.filter((i) => i.is_active && i.quantity > 0);
  const inactiveItems = items.filter((i) => !i.is_active || i.quantity === 0);
  const hasAnyItems = items.length > 0;

  // Render
  return (
    <>
      <Navbar user={user} setUser={setUser} cartRefreshTrigger={cartRefreshTrigger} />

      <div className="min-h-screen bg-gray-50">
        <div className="max-w-4xl mx-auto px-4 py-10">
          {/* Page Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900">Your Cart</h1>
            {!loading && activeItems.length > 0 && (
              <p className="text-gray-500 mt-1">
                {activeItems.length} item{activeItems.length !== 1 ? "s" : ""}{" "}
                in your cart
              </p>
            )}
          </div>

          {/* Loading */}
          {loading ? (
            <div className="flex flex-col items-center justify-center py-32 gap-4">
              <div className="w-10 h-10 border-4 border-orange-500 border-t-transparent rounded-full animate-spin" />
              <p className="text-gray-400">Loading your cart...</p>
            </div>
          ) : !hasAnyItems ? (
            /* Empty Cart */
            <div className="flex flex-col items-center justify-center py-32 gap-4">
              <div className="w-24 h-24 bg-orange-50 rounded-full flex items-center justify-center">
                <svg
                  className="w-12 h-12 text-orange-300"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.5}
                    d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"
                  />
                </svg>
              </div>
              <div className="text-center">
                <h2 className="text-xl font-semibold text-gray-700">
                  Your cart is empty
                </h2>
                <p className="text-gray-400 mt-1">
                  Browse our recipes and add ingredients to get started.
                </p>
              </div>
              <button
                onClick={() => navigate("/recipes")}
                className="mt-2 bg-orange-500 hover:bg-orange-600 text-white px-6 py-3 rounded-xl font-medium transition"
              >
                Browse Recipes
              </button>
            </div>
          ) : (
            /* Cart Content */
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Left: Items */}
              <div className="lg:col-span-2 space-y-4">
                {/* Active items */}
                {activeItems.length > 0 && (
                  <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                    <div className="px-4 py-3 border-b border-gray-100 bg-gray-50">
                      <h2 className="font-semibold text-gray-700 text-sm uppercase tracking-wide">
                        Items
                      </h2>
                    </div>
                    <div className="p-4 space-y-3">
                      {activeItems.map((item) => (
                        <CartItemRow
                          key={item.cart_item_id}
                          item={{ ...item, is_active: true }}
                          onIncrease={handleIncrease}
                          onDecrease={handleDecrease}
                          onRemove={handleRemove}
                          onSwitch={setSwitchingItem}
                        />
                      ))}
                    </div>
                  </div>
                )}

                {/* Removed / inactive items */}
                {inactiveItems.length > 0 && (
                  <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                    <div className="px-4 py-3 border-b border-gray-100 bg-gray-50">
                      <h2 className="font-semibold text-gray-500 text-sm uppercase tracking-wide">
                        Removed Items
                      </h2>
                    </div>
                    <div className="p-4 space-y-3">
                      {inactiveItems.map((item) => (
                        <CartItemRow
                          key={item.cart_item_id}
                          item={{ ...item, is_active: false }}
                          onIncrease={handleIncrease}
                          onDecrease={handleDecrease}
                          onRemove={handleRemove}
                          onSwitch={setSwitchingItem}
                        />
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Right: Summary */}
              <div className="lg:col-span-1">
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 sticky top-24">
                  <div className="px-4 py-3 border-b border-gray-100 bg-gray-50">
                    <h2 className="font-semibold text-gray-700 text-sm uppercase tracking-wide">
                      Order Summary
                    </h2>
                  </div>

                  <div className="p-4 space-y-3">
                    {/* Item breakdown */}
                    {activeItems.map((item) => (
                      <div
                        key={item.cart_item_id}
                        className="flex justify-between text-sm text-gray-600"
                      >
                        <span className="truncate max-w-[60%]">
                          {item.ingredient_name}{" "}
                          <span className="text-gray-400">×{item.quantity}</span>
                        </span>
                        <span className="font-medium shrink-0">
                          Rs. {(item.price * item.quantity).toFixed(2)}
                        </span>
                      </div>
                    ))}

                    {activeItems.length > 0 && (
                      <div className="border-t pt-3 mt-3">
                        <div className="flex justify-between font-semibold text-gray-800">
                          <span>Total</span>
                          <span className="text-orange-600 text-lg">
                            Rs. {totalPrice.toFixed(2)}
                          </span>
                        </div>
                      </div>
                    )}

                    <button
                      onClick={handleClearCart}
                      className="w-full mt-3 py-2.5 rounded-xl border border-red-300 text-red-500 hover:bg-red-50 transition text-sm font-medium"
                    >
                      Empty Cart
                    </button>

                    {activeItems.length === 0 && (
                      <p className="text-gray-400 text-sm text-center py-4">
                        No active items in cart
                      </p>
                    )}

                    <button
                      onClick={() => navigate("/checkout")}
                      disabled={activeItems.length === 0}
                      className={`w-full mt-2 py-3 rounded-xl font-semibold text-white transition ${
                        activeItems.length === 0
                          ? "bg-gray-200 cursor-not-allowed text-gray-400"
                          : "bg-orange-500 hover:bg-orange-600"
                      }`}
                    >
                      Proceed to Checkout
                    </button>

                    <button
                      onClick={() => navigate("/recipes")}
                      className="w-full py-2.5 rounded-xl border border-gray-200 text-gray-600 hover:bg-gray-50 transition text-sm font-medium"
                    >
                      Continue Shopping
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Switch Modal */}
      {switchingItem && (
        <SwitchModal
          item={switchingItem}
          onClose={() => setSwitchingItem(null)}
          onSwitch={handleSwitch}
        />
      )}

      <Footer />
    </>
  );
}