const GUEST_CART_KEY = "guest_cart";

export const getGuestCart = () => {
  try {
    const raw = localStorage.getItem(GUEST_CART_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (err) {
    console.error("Error reading guest cart:", err);
    return [];
  }
};

export const saveGuestCart = (items) => {
  try {
    localStorage.setItem(GUEST_CART_KEY, JSON.stringify(items));
  } catch (err) {
    console.error("Error saving guest cart:", err);
  }
};

export const clearGuestCart = () => {
  try {
    localStorage.removeItem(GUEST_CART_KEY);
  } catch (err) {
    console.error("Error clearing guest cart:", err);
  }
};

export const countGuestCartItems = () => {
  const items = getGuestCart();
  return items.filter((item) => item.is_active && item.quantity > 0).length;
};

export const calculateGuestCartTotal = (items) => {
  return items
    .filter((item) => item.is_active && item.quantity > 0 && Number(item.stock) > 0)
    .reduce((sum, item) => sum + Number(item.price) * Number(item.quantity), 0);
};

export const addGuestCartItem = (newItem) => {
  const items = getGuestCart();

  const existingIndex = items.findIndex(
    (item) =>
      item.product_id === newItem.product_id &&
      item.ingredient_id === newItem.ingredient_id
  );

  if (existingIndex !== -1) {
    items[existingIndex].quantity += 1;
    items[existingIndex].is_active = true;

    const existingRecipes = items[existingIndex].linked_recipes || [];
    const alreadyLinked = existingRecipes.some(
      (r) => Number(r.recipe_id) === Number(newItem.linked_recipes?.[0]?.recipe_id)
    );

    if (!alreadyLinked && newItem.linked_recipes?.[0]) {
      existingRecipes.push(newItem.linked_recipes[0]);
      items[existingIndex].linked_recipes = existingRecipes;
    }
  } else {
    items.push({
      ...newItem,
      cart_item_id: `guest-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      quantity: 1,
      is_active: true,
    });
  }

  saveGuestCart(items);
  return items;
};

export const updateGuestCartItems = (items) => {
  saveGuestCart(items);
};

export const mergeRecipeLinkRemoval = (items, cart_item_id, recipe_id) => {
  return items.map((item) => {
    if (item.cart_item_id !== cart_item_id) return item;

    const updatedRecipes = (item.linked_recipes || []).filter(
      (r) => Number(r.recipe_id) !== Number(recipe_id)
    );

    if (updatedRecipes.length === 0) {
      return null;
    }

    return {
      ...item,
      linked_recipes: updatedRecipes,
    };
  })
  .filter(Boolean);
};