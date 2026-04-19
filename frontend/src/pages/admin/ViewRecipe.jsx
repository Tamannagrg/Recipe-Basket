import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import { FaArrowLeft } from "react-icons/fa";
import Sidebar from "./Sidebar";

export default function ViewRecipe({ setUser }) {
  const navigate = useNavigate();
  const { id } = useParams();

  const [recipeData, setRecipeData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRecipeDetails();
  }, [id]);

  const fetchRecipeDetails = async () => {
    try {
      setLoading(true);

      const res = await axios.get(
        `http://localhost:8000/api/admin/recipes/${id}`
      );

      setRecipeData(res.data);
    } catch (err) {
      console.error("Error fetching recipe details:", err);
      alert("Failed to load recipe details");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen bg-orange-50">
        <Sidebar setUser={setUser} />
        <div className="flex-1 p-8">Loading recipe details...</div>
      </div>
    );
  }

  if (!recipeData) {
    return (
      <div className="flex min-h-screen bg-orange-50">
        <Sidebar setUser={setUser} />
        <div className="flex-1 p-8">Recipe not found.</div>
      </div>
    );
  }

  const { recipe, categories, ingredients, steps } = recipeData;

  const formatQuantity = (value) => {
    const num = Number(value);
  
    if (isNaN(num)) return value;
  
    const rounded = Math.round(num * 100) / 100;
  
    const whole = Math.floor(rounded);
    const decimal = Math.round((rounded - whole) * 100) / 100;
  
    if (decimal === 0) return String(whole);
  
    if (decimal === 0.25) return whole > 0 ? `${whole} 1/4` : "1/4";
    if (decimal === 0.5) return whole > 0 ? `${whole} 1/2` : "1/2";
    if (decimal === 0.75) return whole > 0 ? `${whole} 3/4` : "3/4";
  
    return rounded.toString();
  };

  return (
    <div className="min-h-screen bg-orange-50">
      <Sidebar setUser={setUser} />

      <div className="ml-64 h-screen overflow-y-auto p-6 md:p-8">
        <div className="flex justify-between items-center mb-6">
            {/* Left arrow */}
            <button
              type="button"
              onClick={() => navigate("/admin/recipes")}
              className="p-2 rounded-full hover:bg-orange-100 text-gray-600 hover:text-orange-500 transition"
            >
              <FaArrowLeft className="text-base" />
            </button>

            {/* Right side button */}
            <button
                onClick={() => navigate(`/admin/recipes/edit/${recipe.recipe_id}`)}
                className="bg-[#53D769] text-white px-4 py-2 rounded-lg"
            >
                Edit Recipe
            </button>
        </div>

        {/* Basic Info */}
        <div className="bg-white rounded-xl shadow p-6 mb-6">
          <h2 className="text-lg font-semibold mb-4">Basic Information</h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <p className="text-sm text-gray-500">Recipe ID</p>
              <p className="font-medium">{recipe.recipe_id}</p>
            </div>

            <div>
              <p className="text-sm text-gray-500">Recipe Name</p>
              <p className="font-medium">{recipe.recipe_name}</p>
            </div>

            <div>
              <p className="text-sm text-gray-500">Author Name</p>
              <p className="font-medium">{recipe.author_name}</p>
            </div>

            <div>
              <p className="text-sm text-gray-500">Cooking Time</p>
              <p className="font-medium">{recipe.cooking_time}</p>
            </div>

            <div>
              <p className="text-sm text-gray-500">Base Servings</p>
              <p className="font-medium">{recipe.base_servings}</p>
            </div>

            <div>
              <p className="text-sm text-gray-500">Created At</p>
              <p className="font-medium">
                {recipe.created_at
                  ? new Date(recipe.created_at).toLocaleString()
                  : "-"}
              </p>
            </div>

            <div>
              <p className="text-sm text-gray-500">Updated At</p>
              <p className="font-medium">
                {recipe.updated_at
                  ? new Date(recipe.updated_at).toLocaleDateString()
                  : "-"}
              </p>
            </div>

            <div className="md:col-span-2">
              <label className="block text-gray-500 mb-2">Recipe Image</label>
              {recipe.image ? (
                <img
                  src={`http://localhost:8000${recipe.image}`}
                  alt={recipe.recipe_name}
                  className="w-64 h-44 object-cover rounded-lg border"
                />
              ) : (
                <p className="text-gray-400">No image</p>
              )}
            </div>

            <div className="md:col-span-2">
              <p className="text-sm text-gray-500">Description</p>
              <p className="font-medium leading-7">{recipe.description}</p>
            </div>
          </div>
        </div>

        {/* Categories */}
        <div className="bg-white rounded-xl shadow p-6 mb-6">
          <h2 className="text-lg font-semibold mb-4">Categories</h2>

          {categories && categories.length > 0 ? (
            <div className="flex flex-wrap gap-3">
              {categories.map((category) => (
                <span
                  key={category.category_id}
                  className="px-4 py-2 rounded-full bg-orange-100 text-orange-700 text-sm font-medium"
                >
                  {category.category_name}
                </span>
              ))}
            </div>
          ) : (
            <p className="text-gray-500">No categories found.</p>
          )}
        </div>

        {/* Ingredients */}
        <div className="bg-white rounded-xl shadow p-6 mb-6">
          <h2 className="text-lg font-semibold mb-4">Ingredients</h2>

          {ingredients && ingredients.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-orange-100">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase">
                      SNo.
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase">
                      Ingredient
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase">
                      Quantity
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase">
                      Unit
                    </th>
                  </tr>
                </thead>

                <tbody className="bg-white divide-y divide-gray-200">
                  {ingredients.map((item, index) => (
                    <tr key={item.recipe_ingredient_id || index} className="hover:bg-orange-50">
                      <td className="px-6 py-4 text-sm text-gray-700">
                        {index + 1}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-700">
                        {item.ingredient_name}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-700">
                        {formatQuantity(item.quantity)}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-700">
                        {item.unit}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-gray-500">No ingredients found.</p>
          )}
        </div>

        {/* Steps */}
        <div className="bg-white rounded-xl shadow p-6">
          <h2 className="text-lg font-semibold mb-4">Recipe Steps</h2>

          {steps && steps.length > 0 ? (
            <div className="space-y-4">
              {steps.map((step, index) => (
                <div
                  key={step.step_id || index}
                  className="border border-gray-200 rounded-lg p-4 bg-orange-50"
                >
                  <p className="font-semibold mb-2">Step {step.step_number || index + 1}</p>
                  <p className="text-gray-700 leading-7">{step.instruction}</p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500">No steps found.</p>
          )}
        </div>
      </div>
    </div>
  );
}