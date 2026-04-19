import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { FaArrowLeft } from "react-icons/fa";
import Sidebar from "./Sidebar";

export default function AddRecipe({ setUser }) {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    recipe_name: "",
    description: "",
    cooking_time: "",
    base_servings: "",
    author_name: "",
    categories: [],
    ingredients: [
      {
        ingredient_id: "",
        ingredient_name: "",
        quantity: "",
        unit: "",
        isNew: false,
      },
    ],
    steps: [{ instruction: "" }],
  });

  const [imageFile, setImageFile] = useState(null);
  const [categories, setCategories] = useState([]);
  const [ingredientsList, setIngredientsList] = useState([]);
  const [loading, setLoading] = useState(false);
  const [pageLoading, setPageLoading] = useState(true);

  useEffect(() => {
    fetchFormData();
  }, []);

  const fetchFormData = async () => {
    try {
      setPageLoading(true);
      const res = await axios.get("http://localhost:8000/api/admin/recipe-form-data");
      setCategories(res.data.categories || []);
      setIngredientsList(res.data.ingredients || []);
    } catch (err) {
      console.error("Error fetching recipe form data:", err);
    } finally {
      setPageLoading(false);
    }
  };

  const handleBasicChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleCategoryChange = (categoryId) => {
    setFormData((prev) => {
      const alreadySelected = prev.categories.includes(categoryId);

      return {
        ...prev,
        categories: alreadySelected
          ? prev.categories.filter((id) => id !== categoryId)
          : [...prev.categories, categoryId],
      };
    });
  };

  const handleIngredientChange = (index, field, value) => {
    const updatedIngredients = [...formData.ingredients];
    updatedIngredients[index][field] = value;

    if (field === "ingredient_id") {
      const selectedIngredient = ingredientsList.find(
        (item) => String(item.ingredient_id) === String(value)
      );

      if (selectedIngredient) {
        updatedIngredients[index].ingredient_name = selectedIngredient.ingredient_name;
        updatedIngredients[index].unit = selectedIngredient.default_unit || "";
        updatedIngredients[index].isNew = false;
      } else if (value === "new") {
        updatedIngredients[index].ingredient_id = "";
        updatedIngredients[index].ingredient_name = "";
        updatedIngredients[index].unit = "";
        updatedIngredients[index].isNew = true;
      }
    }

    setFormData((prev) => ({
      ...prev,
      ingredients: updatedIngredients,
    }));
  };

  const addIngredientRow = () => {
    setFormData((prev) => ({
      ...prev,
      ingredients: [
        ...prev.ingredients,
        {
          ingredient_id: "",
          ingredient_name: "",
          quantity: "",
          unit: "",
          isNew: false,
        },
      ],
    }));
  };

  const removeIngredientRow = (index) => {
    setFormData((prev) => ({
      ...prev,
      ingredients: prev.ingredients.filter((_, i) => i !== index),
    }));
  };

  const handleStepChange = (index, value) => {
    const updatedSteps = [...formData.steps];
    updatedSteps[index].instruction = value;

    setFormData((prev) => ({
      ...prev,
      steps: updatedSteps,
    }));
  };

  const addStepRow = () => {
    setFormData((prev) => ({
      ...prev,
      steps: [...prev.steps, { instruction: "" }],
    }));
  };

  const removeStepRow = (index) => {
    setFormData((prev) => ({
      ...prev,
      steps: prev.steps.filter((_, i) => i !== index),
    }));
  };

  const parseQuantityInput = (value) => {
    if (!value) return "";
  
    const trimmed = value.trim();
  
    if (/^\d+\/\d+$/.test(trimmed)) {
      const [a, b] = trimmed.split("/");
      return (Number(a) / Number(b)).toString();
    }
  
    if (/^\d+\s+\d+\/\d+$/.test(trimmed)) {
      const [whole, fraction] = trimmed.split(" ");
      const [a, b] = fraction.split("/");
      return (Number(whole) + Number(a) / Number(b)).toString();
    }
  
    return trimmed;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);

      const submitData = new FormData();
      submitData.append("recipe_name", formData.recipe_name);
      submitData.append("description", formData.description);
      submitData.append("cooking_time", formData.cooking_time);
      submitData.append("base_servings", formData.base_servings);
      submitData.append("author_name", formData.author_name);
      submitData.append("categories", JSON.stringify(formData.categories));
      submitData.append(
        "ingredients",
        JSON.stringify(
          formData.ingredients.map((item) => ({
            ingredient_id: item.isNew ? null : item.ingredient_id || null,
            ingredient_name: item.isNew ? item.ingredient_name : null,
            quantity: parseQuantityInput(item.quantity),
            unit: item.unit,
          }))
        )
      );
      submitData.append(
        "steps",
        JSON.stringify(
          formData.steps.filter((step) => step.instruction.trim() !== "")
        )
      );

      if (imageFile) {
        submitData.append("image", imageFile);
      }

      await axios.post("http://localhost:8000/api/admin/recipes", submitData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      alert("Recipe added successfully");
      navigate("/admin/recipes");
    } catch (err) {
      console.error("Error adding recipe:", err);
      alert(err.response?.data?.error || "Failed to add recipe");
    } finally {
      setLoading(false);
    }
  };

  if (pageLoading) {
    return (
      <div className="flex min-h-screen bg-orange-50">
        <Sidebar setUser={setUser} />
        <div className="flex-1 p-8">Loading form...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-orange-50">
      <Sidebar setUser={setUser} />

      <div className="ml-64 h-screen overflow-y-auto p-6 md:p-8">
        <div className="flex items-center gap-3 mb-6">
            <button
              type="button"
              onClick={() => navigate("/admin/recipes")}
              className="p-2 rounded-full hover:bg-orange-100 text-gray-600 hover:text-orange-500 transition"
            >
              <FaArrowLeft className="text-base" />
            </button>

            <h1 className="text-2xl font-bold">Add Recipe</h1>
          </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          <div className="bg-white rounded-xl shadow p-6 grid grid-cols-1 md:grid-cols-2 gap-4">
            <input
              type="text"
              name="recipe_name"
              placeholder="Recipe Name"
              value={formData.recipe_name}
              onChange={handleBasicChange}
              className="border rounded-lg px-4 py-2"
              required
            />

            <input
              type="text"
              name="author_name"
              placeholder="Author Name"
              value={formData.author_name}
              onChange={handleBasicChange}
              className="border rounded-lg px-4 py-2"
              required
            />

            <input
              type="text"
              name="cooking_time"
              placeholder="Cooking Time (e.g. 30 min)"
              value={formData.cooking_time}
              onChange={handleBasicChange}
              className="border rounded-lg px-4 py-2"
              required
            />

            <input
              type="number"
              name="base_servings"
              placeholder="Base Servings"
              value={formData.base_servings}
              onChange={handleBasicChange}
              className="border rounded-lg px-4 py-2"
              required
            />

            <div className="md:col-span-2">
              <label className="block mb-2 font-medium">Recipe Image</label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setImageFile(e.target.files[0])}
                className="border rounded-lg px-4 py-2 w-full"
                required
              />
            </div>

            <textarea
              name="description"
              placeholder="Description"
              value={formData.description}
              onChange={handleBasicChange}
              className="border rounded-lg px-4 py-2 md:col-span-2 min-h-[120px]"
              required
            />
          </div>

          <div className="bg-white rounded-xl shadow p-6">
            <h2 className="text-lg font-semibold mb-4">Categories</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {categories.map((category) => (
                <label key={category.category_id} className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={formData.categories.includes(category.category_id)}
                    onChange={() => handleCategoryChange(category.category_id)}
                  />
                  <span>{category.category_name}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-xl shadow p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-semibold">Ingredients</h2>
              <button
                type="button"
                onClick={addIngredientRow}
                className="bg-orange-500 text-white px-4 py-2 rounded-lg"
              >
                Add Ingredient
              </button>
            </div>

            <div className="space-y-4">
              {formData.ingredients.map((item, index) => (
                <div key={index} className="grid grid-cols-1 md:grid-cols-4 gap-3 border p-4 rounded-lg">
                  <select
                    value={item.isNew ? "new" : item.ingredient_id}
                    onChange={(e) => handleIngredientChange(index, "ingredient_id", e.target.value)}
                    className="border rounded-lg px-3 py-2"
                  >
                    <option value="">Select Ingredient</option>
                    {ingredientsList.map((ingredient) => (
                      <option key={ingredient.ingredient_id} value={ingredient.ingredient_id}>
                        {ingredient.ingredient_name}
                      </option>
                    ))}
                    <option value="new">+ Add New Ingredient</option>
                  </select>

                  {item.isNew && (
                    <input
                      type="text"
                      placeholder="New Ingredient Name"
                      value={item.ingredient_name}
                      onChange={(e) =>
                        handleIngredientChange(index, "ingredient_name", e.target.value)
                      }
                      className="border rounded-lg px-3 py-2"
                      required
                    />
                  )}

                  <input
                    type="text"
                    step="0.01"
                    placeholder="Quantity"
                    value={item.quantity}
                    onChange={(e) => handleIngredientChange(index, "quantity", e.target.value)}
                    className="border rounded-lg px-3 py-2"
                    required
                  />

                  <input
                    type="text"
                    placeholder="Unit"
                    value={item.unit}
                    onChange={(e) => handleIngredientChange(index, "unit", e.target.value)}
                    className="border rounded-lg px-3 py-2"
                    required
                  />

                  <button
                    type="button"
                    onClick={() => removeIngredientRow(index)}
                    className="bg-red-400 text-white px-3 py-2 rounded-lg"
                    disabled={formData.ingredients.length === 1}
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-xl shadow p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-semibold">Recipe Steps</h2>
              <button
                type="button"
                onClick={addStepRow}
                className="bg-orange-500 text-white px-4 py-2 rounded-lg"
              >
                Add Step
              </button>
            </div>

            <div className="space-y-4">
              {formData.steps.map((step, index) => (
                <div key={index} className="flex gap-3 items-start">
                  <div className="mt-2 font-semibold">{index + 1}.</div>
                  <textarea
                    value={step.instruction}
                    onChange={(e) => handleStepChange(index, e.target.value)}
                    className="border rounded-lg px-4 py-2 flex-1 min-h-[90px]"
                    placeholder={`Step ${index + 1}`}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => removeStepRow(index)}
                    className="bg-red-400 text-white px-3 py-2 rounded-lg"
                    disabled={formData.steps.length === 1}
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="flex gap-3">
            <button
              type="submit"
              disabled={loading}
              className="bg-blue-400 text-white px-6 py-3 rounded-lg"
            >
              {loading ? "Saving..." : "Save Recipe"}
            </button>

            <button
              type="button"
              onClick={() => navigate("/admin/recipes")}
              className="bg-gray-300 text-gray-800 px-6 py-3 rounded-lg"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}