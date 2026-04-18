import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

import { addGuestCartItem } from "../utils/guestCart";

export default function RecipeDetails({ user, setUser }) {
  const { id } = useParams();

  const [recipe, setRecipe] = useState(null);
  const [ingredients, setIngredients] = useState([]);
  const [steps, setSteps] = useState([]);
  const [nutrition, setNutrition] = useState(null);
  const [servingSize, setServingSize] = useState(2);
  const [addedToCart, setAddedToCart] = useState(false);
  const [cartLoading, setCartLoading] = useState(false);
  const [cartError, setCartError] = useState("");

  // Bumping this counter tells the Navbar to re-fetch the cart badge count
  const [cartRefreshTrigger, setCartRefreshTrigger] = useState(0);

  const formatFraction = (num) => {
    const rounded = Math.round(num * 100) / 100;
  
    const fractionMap = {
      0.25: "1/4",
      0.5: "1/2",
      0.75: "3/4",
    };
  
    const whole = Math.floor(rounded);
    const decimal = Math.round((rounded - whole) * 100) / 100;
  
    if (fractionMap[rounded]) return fractionMap[rounded];
    if (fractionMap[decimal]) {
      return whole > 0 ? `${whole} ${fractionMap[decimal]}` : fractionMap[decimal];
    }
  
    return rounded.toString();
  };
  
  const adjustQuantity = (quantity) => {
    const num = Number(quantity);
    if (isNaN(num)) return quantity;
  
    const newNum = (num * servingSize) / Number(recipe.base_servings || 2);
    return formatFraction(newNum);
  };

  useEffect(() => {
    fetch(`http://localhost:8000/api/recipes/${id}`)
      .then((res) => res.json())
      .then((data) => {
        setRecipe(data.recipe);
        setIngredients(data.ingredients); // now includes ingredient_id from fixed recipes route
        setSteps(data.steps);
        setNutrition(data.nutrition);
      });
  }, [id]);

  const handleAddToCart = async () => {
    setCartLoading(true);
    setCartError("");
    setAddedToCart(false);
  
    try {
      // GUEST CART FLOW
      if (!user) {
        await Promise.allSettled(
          ingredients.map(async (ing) => {
            try {
              const productRes = await axios.get(
                `http://localhost:8000/api/products/by-ingredient/${encodeURIComponent(
                  ing.ingredient_name
                )}`
              );
  
              const products = productRes.data || [];
              if (!products.length) return;
  
              let selectedProduct = null;
  
              for (const p of products) {
                const stockRes = await axios.get(
                  `http://localhost:8000/api/products/stock/${p.product_id}`
                );
  
                if (Number(stockRes.data.stock) > 0) {
                  selectedProduct = p;
                  break;
                }
              }
  
              if (!selectedProduct) {
                selectedProduct = products[0];
              }
  
              const stockRes = await axios.get(
                `http://localhost:8000/api/products/stock/${selectedProduct.product_id}`
              );
  
              addGuestCartItem({
                product_id: Number(selectedProduct.product_id),
                ingredient_id: Number(ing.ingredient_id),
                ingredient_name: ing.ingredient_name,
                brand_name: selectedProduct.brand_name || "",
                weight: selectedProduct.weight || "",
                price: Number(selectedProduct.price ?? 0),
                stock: Number(stockRes.data.stock ?? 0),
                image: selectedProduct.product_image
                  ? `http://localhost:8000${selectedProduct.product_image}`
                  : selectedProduct.image
                  ? `http://localhost:8000${selectedProduct.image}`
                  : null,
                linked_recipes: [
                  {
                    recipe_id: Number(id),
                    recipe_name: recipe.recipe_name,
                    recipe_image: recipe.image,
                  },
                ],
              });
            } catch (err) {
              console.error(
                "Guest add to cart failed for:",
                ing.ingredient_name,
                err.response?.data || err.message
              );
            }
          })
        );
  
        setAddedToCart(true);
        setCartRefreshTrigger((prev) => prev + 1);
        setTimeout(() => setAddedToCart(false), 3000);
        return;
      }
  
      // LOGGED-IN USER FLOW
      const cartRes = await axios.post("http://localhost:8000/api/cart", {
        user_id: user.user_id,
      });
  
      const cart_id = cartRes.data.cart_id;
  
      await Promise.allSettled(
        ingredients.map(async (ing) => {
          try {
            const productRes = await axios.get(
              `http://localhost:8000/api/products/by-ingredient/${encodeURIComponent(
                ing.ingredient_name
              )}`
            );
  
            const products = productRes.data || [];
            if (!products.length) return;
  
            let selectedProduct = null;
  
            for (const p of products) {
              const stockRes = await axios.get(
                `http://localhost:8000/api/products/stock/${p.product_id}`
              );
  
              if (Number(stockRes.data.stock) > 0) {
                selectedProduct = p;
                break;
              }
            }
  
            if (!selectedProduct) {
              selectedProduct = products[0];
            }
  
            await axios.post("http://localhost:8000/api/cart/add", {
              cart_id,
              product_id: selectedProduct.product_id,
              ingredient_id: ing.ingredient_id,
              recipe_id: Number(id),
            });
          } catch (err) {
            console.error(
              "Add to cart failed for:",
              ing.ingredient_name,
              err.response?.data || err.message
            );
          }
        })
      );
  
      setAddedToCart(true);
      setCartRefreshTrigger((prev) => prev + 1);
      setTimeout(() => setAddedToCart(false), 3000);
    } catch (err) {
      console.error("Error adding to cart:", err);
      setCartError("Something went wrong. Please try again.");
    } finally {
      setCartLoading(false);
    }
  };

  if (!recipe) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-gray-500 text-lg">Loading...</div>
      </div>
    );
  }

  return (
    <>
      {/* Pass cartRefreshTrigger so Navbar re-fetches the badge count */}
      <Navbar
        user={user}
        setUser={setUser}
        cartRefreshTrigger={cartRefreshTrigger}
      />

      <div className="max-w-6xl mx-auto p-8">
        {/* IMAGE */}
        <img
          src={recipe.image ? `http://localhost:8000${recipe.image}` : "/placeholder.png"}
          alt={recipe.name}
          className="w-full h-100 object-cover rounded-lg"
        />

        {/* TITLE */}
        <h1 className="text-5xl font-bold mt-6">{recipe.recipe_name}</h1>

        <div className="my-4">
          <p>
            <span className="font-semibold text-xl">
              By: {recipe.author_name || "Unknown"}
            </span>
          </p>
          <p className="text-gray-600">
            Updated on: {recipe.updated_at?.split("T")[0]}
          </p>
        </div>

        <p className="text-gray-700 text-lg mt-4">{recipe.description}</p>

        <div className="flex gap-10 mt-10">
          <div className="flex flex-col">
            <span className="font-semibold">Cooking time</span>
            <span className="text-gray-600">{recipe.cooking_time}</span>
          </div>
          <div className="flex flex-col">
            <span className="font-semibold">Servings</span>
            <span className="text-gray-600">{recipe.base_servings}</span>
          </div>
        </div>

        {/* INGREDIENTS + STEPS */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 mt-12">
          {/* Instructions */}
          <div className="md:col-span-2">
            <h2 className="text-2xl font-semibold mb-4">Instructions</h2>
            <ol className="space-y-4 list-decimal ml-6 text-gray-700 leading-relaxed">
              {steps.map((step) => (
                <li key={step.step_number}>{step.instruction}</li>
              ))}
            </ol>
          </div>

          {/* Ingredients sidebar */}
          <div className="md:col-span-1 sticky top-24 self-start">
            <div className="bg-gray-50 p-6 rounded-xl shadow-md">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-2xl font-semibold">Ingredients</h2>
                <div className="flex gap-2">
                  {[2, 4, 6].map((size) => (
                    <button
                      key={size}
                      onClick={() => setServingSize(size)}
                      className={`px-4 py-1 rounded-lg font-medium border ${
                        servingSize === size
                          ? "bg-orange-500 text-white border-orange-500"
                          : "bg-white text-gray-700 border-gray-300 hover:bg-gray-200"
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>

              <ul className="space-y-2 text-gray-700">
                {ingredients.map((ing, index) => (
                  <li key={index}>
                    {adjustQuantity(ing.quantity)} {ing.unit} {ing.ingredient_name}
                  </li>
                ))}
              </ul>

              {/* Success banner */}
              {addedToCart && (
                <div className="mt-4 flex items-center gap-2 bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg">
                  <svg
                    className="w-5 h-5 flex-shrink-0"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                  <span className="text-sm font-medium">
                    Ingredients added to the cart!
                  </span>
                </div>
              )}

              {/* Error banner */}
              {cartError && (
                <div className="mt-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
                  {cartError}
                </div>
              )}

              <button
                onClick={handleAddToCart}
                disabled={cartLoading}
                className={`mt-6 w-full transition text-white px-6 py-3 rounded-lg font-medium ${
                  cartLoading
                    ? "bg-orange-300 cursor-not-allowed"
                    : "bg-orange-500 hover:bg-orange-600"
                }`}
              >
                {cartLoading ? (
                  <span className="flex items-center justify-center gap-2">
                    <svg
                      className="animate-spin h-4 w-4"
                      viewBox="0 0 24 24"
                      fill="none"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      />
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8v8H4z"
                      />
                    </svg>
                    Adding...
                  </span>
                ) : (
                  "Add Items to Cart"
                )}
              </button>
            </div>

            {/* Nutrition */}
            {nutrition && (
              <div className="mt-6 bg-gray-50 p-6 rounded-xl shadow-md">
                <h2 className="text-xl font-semibold mb-4">
                  Nutrition (per serving)
                </h2>
                <div className="grid grid-cols-1 gap-2 text-gray-700 text-sm">
                  {[
                    ["Calories", nutrition.calories, "kcal"],
                    ["Fat", nutrition.fat, "g"],
                    ["Saturated Fat", nutrition.saturated_fat, "g"],
                    ["Carbohydrates", nutrition.carbohydrates, "g"],
                    ["Sugar", nutrition.sugar, "g"],
                    ["Fiber", nutrition.fiber, "g"],
                    ["Protein", nutrition.protein, "g"],
                    ["Cholesterol", nutrition.cholesterol, "mg"],
                    ["Sodium", nutrition.sodium, "mg"],
                  ].map(([label, value, unit], i, arr) => (
                    <div
                      key={label}
                      className={`flex justify-between pb-1 ${
                        i < arr.length - 1 ? "border-b" : ""
                      }`}
                    >
                      <span>{label}</span>
                      <span className="font-medium">
                        {value}
                        {unit}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <Footer />
    </>
  );
}