import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

import {
  getGuestCart,
  updateGuestCartItems,
  calculateGuestCartTotal,
} from "../utils/guestCart";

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
function CartItemRow({
  item,
  onIncrease,
  onDecrease,
  onRemove,
  onSwitch,
  customDecrease,
}) {
  const isInactive = !item.is_active || item.quantity === 0;
  const isOutOfStock = Number(item.stock) === 0;

  const handleMinusClick = () => {
    if (customDecrease) {
      customDecrease(item);
    } else {
      onDecrease(item.cart_item_id);
    }
  };

  return (
    <div
      className={`flex items-center gap-4 px-4 py-4 rounded-xl border transition ${
        isInactive
          ? "border-dashed border-gray-200 bg-gray-50 opacity-60"
          : "border-gray-100 bg-white hover:shadow-sm"
      }`}
    >
      <div className="flex items-center gap-3 flex-1 min-w-0">
        <div className="w-16 h-16 rounded-lg overflow-hidden bg-gray-100 shrink-0">
          {item.image ? (
            <img
              src={
                item.image
                  ? item.image.startsWith("http")
                    ? item.image
                    : `http://localhost:8000${item.image}`
                  : "/placeholder.png"
              }
              alt={item.ingredient_name}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-xs text-gray-400">
              No image
            </div>
          )}
        </div>

        <div className="min-w-0">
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
      </div>

      {!isInactive && (
        <div className="text-right shrink-0">
          <p className="font-semibold text-gray-800">
            Rs.{" "}
            {(
              Number(item.price ?? 0) * Number(item.quantity ?? 0)
            ).toFixed(2)}
          </p>
          <p className="text-xs text-gray-400">
            Rs. {Number(item.price ?? 0).toFixed(2)} each
          </p>
        </div>
      )}

      <div className="flex items-center gap-2 shrink-0">
        {isInactive ? (
          <button
            onClick={() => onIncrease(item.cart_item_id)}
            title="Add back to cart"
            className="w-8 h-8 rounded-full bg-orange-100 hover:bg-orange-200 text-orange-600 font-bold flex items-center justify-center text-lg transition"
          >
            +
          </button>
        ) : isOutOfStock ? (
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
            <div className="flex items-center border border-gray-200 rounded-lg overflow-hidden">
              <button
                onClick={handleMinusClick}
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

  const [recipeToRemove, setRecipeToRemove] = useState(null);
  const [removingRecipe, setRemovingRecipe] = useState(false);
  const [recipeRemoveError, setRecipeRemoveError] = useState("");

  const [cartId, setCartId] = useState(null);
  const [items, setItems] = useState([]);
  const [totalPrice, setTotalPrice] = useState(0);
  const [loading, setLoading] = useState(true);
  const [switchingItem, setSwitchingItem] = useState(null);

  const [cartRefreshTrigger, setCartRefreshTrigger] = useState(0);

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

  const handleClearCart = async () => {
    try {
      if (!user) {
        updateGuestCartItems([]);
        setItems([]);
        setTotalPrice(0);
        setCartRefreshTrigger((prev) => prev + 1);
        return;
      }

      await axios.post("http://localhost:8000/api/cart/clear", {
        cart_id: cartId,
      });

      setItems([]);
      setTotalPrice(0);
      setCartRefreshTrigger((prev) => prev + 1);
    } catch (err) {
      console.error("Error clearing cart:", err);
    }
  };

  const fetchCart = async () => {
    try {
      setLoading(true);

      if (!user) {
        const guestItems = getGuestCart();
        setCartId(null);
        setItems(guestItems);
        setTotalPrice(calculateGuestCartTotal(guestItems));
        return;
      }

      const cartRes = await axios.post("http://localhost:8000/api/cart", {
        user_id: user.user_id,
      });

      const cid = Number(cartRes.data.cart_id);
      setCartId(cid);

      const res = await axios.get(`http://localhost:8000/api/cart/${cid}`);

      setItems(res.data.items || []);
      setTotalPrice(Number(res.data.total_price) || 0);
    } catch (err) {
      console.error("Error fetching cart:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCart();
  }, [user]);

  const handleIncrease = async (cart_item_id) => {
    try {
      if (!user) {
        const updated = items.map((item) =>
          item.cart_item_id === cart_item_id
            ? {
                ...item,
                quantity: item.quantity + 1,
                is_active: true,
              }
            : item
        );

        updateGuestCartItems(updated);
        setItems(updated);
        setTotalPrice(calculateGuestCartTotal(updated));
        setCartRefreshTrigger((prev) => prev + 1);
        return;
      }

      await axios.post("http://localhost:8000/api/cart/increase", {
        cart_item_id,
        amount: 1,
      });

      setCartRefreshTrigger((prev) => prev + 1);
      fetchCart();
    } catch (err) {
      if (err.response?.data?.error === "Not enough stock available") {
        openModal("Sorry, no more stock available for this item.", "error");
      } else {
        console.error("Increase error:", err);
      }
    }
  };

  const handleDecrease = async (cart_item_id) => {
    try {
      if (!user) {
        const updated = items.map((item) => {
          if (item.cart_item_id !== cart_item_id) return item;

          const newQty = item.quantity - 1;

          if (newQty <= 0) {
            return { ...item, quantity: 0, is_active: false };
          }

          return { ...item, quantity: newQty };
        });

        updateGuestCartItems(updated);
        setItems(updated);
        setTotalPrice(calculateGuestCartTotal(updated));
        setCartRefreshTrigger((prev) => prev - 1);
        return;
      }

      await axios.post("http://localhost:8000/api/cart/decrease", {
        cart_item_id,
        amount: 1,
      });

      setCartRefreshTrigger((prev) => prev - 1);
      fetchCart();
    } catch (err) {
      console.error("Decrease error:", err);
    }
  };

  const handleRemove = async (cart_item_id) => {
    try {
      if (!user) {
        const updated = items.map((item) =>
          item.cart_item_id === cart_item_id
            ? { ...item, is_active: false, quantity: 0 }
            : item
        );

        updateGuestCartItems(updated);
        setItems(updated);
        setTotalPrice(calculateGuestCartTotal(updated));
        setCartRefreshTrigger((prev) => prev + 1);
        return;
      }

      setItems((prevItems) => {
        const updated = prevItems.map((item) =>
          item.cart_item_id === cart_item_id
            ? { ...item, is_active: false, quantity: 0 }
            : item
        );

        const newTotal = updated
          .filter(
            (item) =>
              item.is_active && item.quantity > 0 && Number(item.stock) > 0
          )
          .reduce(
            (sum, item) => sum + Number(item.price) * Number(item.quantity),
            0
          );

        setTotalPrice(newTotal);
        return updated;
      });

      setCartRefreshTrigger((prev) => prev + 1);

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
      if (!user) {
        const productRes = await axios.get(
          `http://localhost:8000/api/products/by-ingredient/${encodeURIComponent(
            switchingItem.ingredient_name
          )}`
        );

        const newProduct = (productRes.data || []).find(
          (p) => Number(p.product_id) === Number(new_product_id)
        );

        if (!newProduct) return;

        const stockRes = await axios.get(
          `http://localhost:8000/api/products/stock/${new_product_id}`
        );

        const updated = items.map((item) =>
          item.cart_item_id === switchingItem.cart_item_id
            ? {
                ...item,
                product_id: newProduct.product_id,
                brand_name: newProduct.brand_name,
                weight: newProduct.weight,
                price: Number(newProduct.price),
                stock: Number(stockRes.data.stock || 0),
              }
            : item
        );

        updateGuestCartItems(updated);
        setItems(updated);
        setTotalPrice(calculateGuestCartTotal(updated));
        setSwitchingItem(null);
        setCartRefreshTrigger((prev) => prev - 1);
        return;
      }

      await axios.post("http://localhost:8000/api/cart/switch", {
        cart_item_id: switchingItem.cart_item_id,
        new_product_id,
      });

      setSwitchingItem(null);
      setCartRefreshTrigger((prev) => prev - 1);
      fetchCart();
    } catch (err) {
      console.error("Switch error:", err);
    }
  };

  const handleSharedDecrease = async (sharedItem) => {
    try {
      if (!user) {
        handleDecrease(sharedItem.cart_item_id);
        return;
      }

      await axios.post("http://localhost:8000/api/cart/decrease", {
        cart_item_id: sharedItem.cart_item_id,
        amount: 1,
      });

      setCartRefreshTrigger((prev) => prev - 1);
      fetchCart();
    } catch (err) {
      console.error("Shared decrease error:", err);
    }
  };

  const handleRemoveRecipe = async () => {
    if (!recipeToRemove?.recipe_id) return;

    try {
      setRemovingRecipe(true);
      setRecipeRemoveError("");

      const affectedItems = items.filter((item) =>
        (item.linked_recipes || []).some(
          (r) => Number(r.recipe_id) === Number(recipeToRemove.recipe_id)
        )
      );

      if (affectedItems.length === 0) {
        setRecipeRemoveError("No ingredients found for this recipe.");
        return;
      }

      if (!user) {
        const updatedGuestItems = items
          .map((item) => {
            const remainingRecipes = (item.linked_recipes || []).filter(
              (r) => Number(r.recipe_id) !== Number(recipeToRemove.recipe_id)
            );

            if (remainingRecipes.length === 0) {
              return null;
            }

            return {
              ...item,
              linked_recipes: remainingRecipes,
            };
          })
          .filter(Boolean);

        updateGuestCartItems(updatedGuestItems);
        setItems(updatedGuestItems);
        setTotalPrice(calculateGuestCartTotal(updatedGuestItems));
        setRecipeToRemove(null);
        setRecipeRemoveError("");
        setCartRefreshTrigger((prev) => prev + 1);
        return;
      }

      await Promise.all(
        affectedItems.map((item) =>
          axios.post("http://localhost:8000/api/cart/remove-recipe-link", {
            cart_item_id: item.cart_item_id,
            recipe_id: recipeToRemove.recipe_id,
          })
        )
      );

      setRecipeToRemove(null);
      setRecipeRemoveError("");
      setCartRefreshTrigger((prev) => prev + 1);
      fetchCart();
    } catch (err) {
      console.error("Error removing recipe items:", err);
      setRecipeRemoveError(
        err.response?.data?.error || "Failed to remove recipe items"
      );
    } finally {
      setRemovingRecipe(false);
    }
  };

  const activeItems = items.filter((i) => i.is_active && i.quantity > 0);
  const inactiveItems = items.filter((i) => !i.is_active || i.quantity === 0);
  const hasAnyItems = items.length > 0;

  const purchasableActiveItems = activeItems.filter(
    (item) => Number(item.stock) > 0
  );

  const sharedItemsWithRecipes = activeItems.filter(
    (item) => (item.linked_recipes || []).length >= 2
  );

  const nonSharedItems = activeItems.filter(
    (item) => (item.linked_recipes || []).length < 2
  );

  const recipeSectionsMap = new Map();

  nonSharedItems.forEach((item) => {
    const recipe = item.linked_recipes?.[0];

    const sectionKey = recipe?.recipe_id
      ? `recipe-${recipe.recipe_id}`
      : `ungrouped-${item.cart_item_id}`;

    if (!recipeSectionsMap.has(sectionKey)) {
      recipeSectionsMap.set(sectionKey, {
        section_key: sectionKey,
        recipe_id: recipe?.recipe_id || null,
        recipe_name: recipe?.recipe_name || "Recipe Items",
        recipe_image: recipe?.recipe_image || null,
        items: [],
      });
    }

    recipeSectionsMap.get(sectionKey).items.push(item);
  });

  const recipeSections = Array.from(recipeSectionsMap.values());

  return (
    <>
      <Navbar
        user={user}
        setUser={setUser}
        cartRefreshTrigger={cartRefreshTrigger}
      />

      <div className="min-h-screen bg-gray-50">
        <div className="max-w-6xl mx-auto px-4 py-10">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900">Your Cart</h1>
            {!loading && activeItems.length > 0 && (
              <p className="text-gray-500 mt-1">
                {activeItems.length} item{activeItems.length !== 1 ? "s" : ""}{" "}
                in your cart
              </p>
            )}
          </div>

          {loading ? (
            <div className="flex flex-col items-center justify-center py-32 gap-4">
              <div className="w-10 h-10 border-4 border-orange-500 border-t-transparent rounded-full animate-spin" />
              <p className="text-gray-400">Loading your cart...</p>
            </div>
          ) : !hasAnyItems ? (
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
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 space-y-4">
                {recipeSections.map((section) => (
                  <div
                    key={section.section_key}
                    className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden"
                  >
                    <div className="p-4 border-b border-gray-100 bg-gray-50">
                      <div className="flex items-start gap-4">
                        <div className="w-28 h-28 rounded-lg overflow-hidden bg-gray-100 shrink-0">
                          {section.recipe_image ? (
                            <img
                              src={`http://localhost:8000${section.recipe_image}`}
                              alt={section.recipe_name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-xs text-gray-400">
                              No image
                            </div>
                          )}
                        </div>

                        <div className="flex-1 flex items-start justify-between gap-4">
                          <h2 className="text-3xl font-bold text-gray-900">
                            {section.recipe_name}
                          </h2>

                          <button
                            onClick={() => {
                              setRecipeRemoveError("");
                              setRecipeToRemove({
                                recipe_id: section.recipe_id,
                                recipe_name: section.recipe_name,
                              });
                            }}
                            className="text-pink-500 hover:text-pink-600 text-3xl leading-none font-bold"
                            title="Remove this recipe"
                          >
                            ×
                          </button>
                        </div>
                      </div>
                    </div>

                    <div className="p-4 space-y-3">
                      {section.items.map((item) => (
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
                ))}

                {sharedItemsWithRecipes.length > 0 && (
                  <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                    <div className="px-4 py-3 border-b border-gray-100 bg-gray-50">
                      <h2 className="text-2xl font-bold text-gray-900">
                        Shared Ingredients
                      </h2>
                    </div>

                    <div className="p-4 space-y-3">
                      {sharedItemsWithRecipes.map((item) => (
                        <div key={item.cart_item_id}>
                          <CartItemRow
                            item={{ ...item, is_active: true }}
                            onIncrease={handleIncrease}
                            onDecrease={handleDecrease}
                            onRemove={handleRemove}
                            onSwitch={setSwitchingItem}
                            customDecrease={handleSharedDecrease}
                          />
                          <p className="text-xs text-gray-500 italic mt-2 ml-2">
                            Shared between:{" "}
                            {(item.linked_recipes || [])
                              .map((r) => r.recipe_name)
                              .join(", ")}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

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

              <div className="lg:col-span-1">
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 sticky top-24">
                  <div className="px-4 py-3 border-b border-gray-100 bg-gray-50">
                    <h2 className="font-semibold text-gray-700 text-sm uppercase tracking-wide">
                      Order Summary
                    </h2>
                  </div>

                  <div className="p-4 space-y-3">
                    {purchasableActiveItems.map((item) => (
                      <div
                        key={item.cart_item_id}
                        className="flex justify-between text-sm text-gray-600"
                      >
                        <span className="truncate max-w-[60%]">
                          {item.ingredient_name}{" "}
                          <span className="text-gray-400">
                            ×{item.quantity}
                          </span>
                        </span>
                        <span className="font-medium shrink-0">
                          Rs.{" "}
                          {(
                            Number(item.price) * Number(item.quantity)
                          ).toFixed(2)}
                        </span>
                      </div>
                    ))}

                    {purchasableActiveItems.length > 0 && (
                      <div className="border-t pt-3 mt-3">
                        <div className="flex justify-between font-semibold text-gray-800">
                          <span>Total</span>
                          <span className="text-orange-600 text-lg">
                            Rs. {Number(totalPrice).toFixed(2)}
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

                    {purchasableActiveItems.length === 0 && (
                      <p className="text-gray-400 text-sm text-center py-4">
                        No active items in cart
                      </p>
                    )}

                    <button
                      onClick={() => {
                        if (!user) {
                          navigate("/login", { state: { from: "/cart" } });
                        } else {
                          navigate("/checkout");
                        }
                      }}
                      disabled={purchasableActiveItems.length === 0}
                      className={`w-full mt-2 py-3 rounded-xl font-semibold text-white transition ${
                        purchasableActiveItems.length === 0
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

      {switchingItem && (
        <SwitchModal
          item={switchingItem}
          onClose={() => setSwitchingItem(null)}
          onSwitch={handleSwitch}
        />
      )}

      {recipeToRemove && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md mx-4 p-6">
            <h3 className="text-xl font-semibold text-gray-800 mb-3">
              Remove Recipe
            </h3>

            <p className="text-gray-600 mb-6">
              Do you want to remove the ingredients for this recipe?
            </p>

            {recipeRemoveError && (
              <div className="mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
                {recipeRemoveError}
              </div>
            )}

            <div className="flex justify-end gap-3">
              <button
                onClick={() => {
                  setRecipeToRemove(null);
                  setRecipeRemoveError("");
                }}
                className="px-5 py-2 rounded-lg bg-gray-200 hover:bg-gray-300 text-gray-800"
                disabled={removingRecipe}
              >
                No
              </button>

              <button
                onClick={handleRemoveRecipe}
                className="px-5 py-2 rounded-lg bg-red-500 hover:bg-red-600 text-white"
                disabled={removingRecipe}
              >
                {removingRecipe ? "Removing..." : "Yes"}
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