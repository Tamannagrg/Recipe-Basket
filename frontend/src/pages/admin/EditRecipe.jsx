import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import Sidebar from "./Sidebar";

export default function EditRecipe({ setUser }) {
  const navigate = useNavigate();
  const { id } = useParams();

  const [formData, setFormData] = useState({
    recipe_name: "",
    description: "",
    image: "",
    cooking_time: "",
    base_servings: "",
    author_name: "",
    categories: [],
    ingredients: [],
    steps: [],
  });

  const [categories, setCategories] = useState([]);
  const [ingredientsList, setIngredientsList] = useState([]);
  const [pageLoading, setPageLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showImageUpload, setShowImageUpload] = useState(false);
  const [newImageFile, setNewImageFile] = useState(null);

  useEffect(() => {
    fetchAllData();
  }, [id]);

  const fetchAllData = async () => {
    try {
      setPageLoading(true);

      const [formRes, recipeRes] = await Promise.all([
        axios.get("http://localhost:8000/api/admin/recipe-form-data"),
        axios.get(`http://localhost:8000/api/admin/recipes/${id}`),
      ]);

      const recipeData = recipeRes.data;

      setCategories(formRes.data.categories || []);
      setIngredientsList(formRes.data.ingredients || []);

      setFormData({
        recipe_name: recipeData.recipe.recipe_name || "",
        description: recipeData.recipe.description || "",
        image: recipeData.recipe.image || "",
        cooking_time: recipeData.recipe.cooking_time || "",
        base_servings: recipeData.recipe.base_servings || "",
        author_name: recipeData.recipe.author_name || "",
        categories: (recipeData.categories || []).map((c) => c.category_id),
        ingredients:
          (recipeData.ingredients || []).map((item) => ({
            ingredient_id: item.ingredient_id || "",
            ingredient_name: item.ingredient_name || "",
            quantity: item.quantity || "",
            unit: item.unit || "",
            isNew: false,
          })) || [],
        steps:
          (recipeData.steps || []).map((step) => ({
            instruction: step.instruction || "",
          })) || [],
      });
    } catch (err) {
      console.error("Error fetching recipe details:", err);
      alert("Failed to load recipe data");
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

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);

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
            quantity: item.quantity,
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

      if (newImageFile) {
        submitData.append("image", newImageFile);
      }

      await axios.put(`http://localhost:8000/api/admin/recipes/${id}`, submitData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      alert("Recipe updated successfully");
      navigate("/admin/recipes");
    } catch (err) {
      console.error("Error updating recipe:", err);
      alert(err.response?.data?.error || "Failed to update recipe");
    } finally {
      setSaving(false);
    }
  };

  if (pageLoading) {
    return (
      <div className="flex min-h-screen bg-orange-50">
        <Sidebar setUser={setUser} />
        <div className="flex-1 p-8">Loading recipe...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-orange-50">
      <Sidebar setUser={setUser} />

      <div className="ml-64 h-screen overflow-y-auto p-6 md:p-8">
        <h1 className="text-2xl font-bold mb-6">Edit Recipe</h1>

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
              placeholder="Cooking Time"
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

              {formData.image && (
                <img
                  src={`http://localhost:8000${formData.image}`}
                  alt={formData.recipe_name}
                  className="w-40 h-32 object-cover rounded-lg border mb-3"
                />
              )}

              {!showImageUpload ? (
                <button
                  type="button"
                  onClick={() => setShowImageUpload(true)}
                  className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg"
                >
                  Change Image
                </button>
              ) : (
                <div className="space-y-3">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => setNewImageFile(e.target.files[0])}
                    className="border rounded-lg px-4 py-2 w-full"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setShowImageUpload(false);
                      setNewImageFile(null);
                    }}
                    className="bg-gray-300 text-gray-800 px-4 py-2 rounded-lg"
                  >
                    Cancel Image Change
                  </button>
                </div>
              )}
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
                <div
                  key={index}
                  className="grid grid-cols-1 md:grid-cols-4 gap-3 border p-4 rounded-lg"
                >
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
                    type="number"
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
                    className="bg-red-500 text-white px-3 py-2 rounded-lg"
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
                    className="bg-red-500 text-white px-3 py-2 rounded-lg"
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
              disabled={saving}
              className="bg-green-600 text-white px-6 py-3 rounded-lg"
            >
              {saving ? "Updating..." : "Update Recipe"}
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