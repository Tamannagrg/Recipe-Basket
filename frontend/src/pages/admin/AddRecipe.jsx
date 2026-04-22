import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { FaArrowLeft } from "react-icons/fa";
import Sidebar from "./Sidebar";

function CustomModal({ isOpen, message, onClose, type = "info" }) {
  if (!isOpen) return null;

  const titleColor =
    type === "error" ? "text-red-600" : "text-green-600";

  const buttonColor =
    type === "error"
      ? "bg-red-500 hover:bg-red-600"
      : "bg-green-500 hover:bg-green-600";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="bg-white rounded-xl shadow-xl p-6 w-[90%] max-w-md">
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

export default function AddRecipe({ setUser }) {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    recipe_name: "",
    description: "",
    cooking_time: "",
    base_servings: 2,
    author_name: "",
    categories: [],
    nutrition: {
      calories: "",
      fat: "",
      saturated_fat: "",
      carbohydrates: "",
      sugar: "",
      fiber: "",
      protein: "",
      cholesterol: "",
      sodium: "",
    },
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

  // NEW MODAL STATES
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMessage, setModalMessage] = useState("");
  const [modalType, setModalType] = useState("info");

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

  const handleModalClose = () => {
    setModalOpen(false);
    if (modalType === "success") {
      navigate("/admin/recipes");
    }
  };

  const handleBasicChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleNutritionChange = (e) => {
    const { name, value } = e.target;
  
    setFormData((prev) => ({
      ...prev,
      nutrition: {
        ...prev.nutrition,
        [name]: value,
      },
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
        updatedIngredients[index] = {
          ingredient_id: "",
          ingredient_name: "",
          quantity: "",
          unit: "",
          isNew: true,
        };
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

  const validateRecipeForm = () => {
    if (!formData.recipe_name.trim()) {
      setModalMessage("Recipe name is required.");
      setModalType("error");
      setModalOpen(true);
      return false;
    }
  
    if (!formData.description.trim()) {
      setModalMessage("Description is required.");
      setModalType("error");
      setModalOpen(true);
      return false;
    }
  
    if (!formData.cooking_time.trim()) {
      setModalMessage("Cooking time is required.");
      setModalType("error");
      setModalOpen(true);
      return false;
    }
  
    if (!formData.base_servings || Number(formData.base_servings) <= 0) {
      setModalMessage("Base servings must be greater than 0.");
      setModalType("error");
      setModalOpen(true);
      return false;
    }
  
    if (!formData.categories || formData.categories.length === 0) {
      setModalMessage("Please select at least one category.");
      setModalType("error");
      setModalOpen(true);
      return false;
    }
  
    if (!formData.ingredients || formData.ingredients.length === 0) {
      setModalMessage("Please add at least one ingredient.");
      setModalType("error");
      setModalOpen(true);
      return false;
    }
  
    for (let i = 0; i < formData.ingredients.length; i++) {
      const item = formData.ingredients[i];
  
      const ingredientName =
        item.isNew
          ? item.ingredient_name?.trim()
          : item.ingredient_id;
  
      if (!ingredientName) {
        setModalMessage(`Ingredient name is required in ingredient row ${i + 1}.`);
        setModalType("error");
        setModalOpen(true);
        return false;
      }
  
      if (item.quantity === "" || item.quantity === null || item.quantity === undefined) {
        setModalMessage(`Quantity is required in ingredient row ${i + 1}.`);
        setModalType("error");
        setModalOpen(true);
        return false;
      }
  
      const parsedQty = Number(parseQuantityInput(String(item.quantity)));
      if (isNaN(parsedQty) || parsedQty <= 0) {
        setModalMessage(`Quantity must be greater than 0 in ingredient row ${i + 1}.`);
        setModalType("error");
        setModalOpen(true);
        return false;
      }
  
      if (!item.unit.trim()) {
        setModalMessage(`Unit is required in ingredient row ${i + 1}.`);
        setModalType("error");
        setModalOpen(true);
        return false;
      }
    }
  
    const validSteps = formData.steps.filter(
      (step) => step.instruction.trim() !== ""
    );
  
    if (validSteps.length === 0) {
      setModalMessage("Please add at least one step with instruction.");
      setModalType("error");
      setModalOpen(true);
      return false;
    }
  
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
  
    if (!validateRecipeForm()) return;
  
    try {
      setLoading(true);
  
      const submitData = new FormData();
      submitData.append("recipe_name", formData.recipe_name.trim());
      submitData.append("description", formData.description.trim());
      submitData.append("cooking_time", formData.cooking_time.trim());
      submitData.append("base_servings", formData.base_servings);
      submitData.append("author_name", formData.author_name.trim());
      submitData.append("categories", JSON.stringify(formData.categories));
  
      submitData.append(
        "ingredients",
        JSON.stringify(
          formData.ingredients.map((item) => ({
            ingredient_id: item.isNew ? null : item.ingredient_id || null,
            ingredient_name: item.isNew ? item.ingredient_name.trim() : null,
            quantity: parseQuantityInput(item.quantity),
            unit: item.unit.trim(),
          }))
        )
      );
  
      submitData.append(
        "steps",
        JSON.stringify(
          formData.steps
            .filter((step) => step.instruction.trim() !== "")
            .map((step) => ({
              instruction: step.instruction.trim(),
            }))
        )
      );
  
      if (imageFile) {
        submitData.append("image", imageFile);
      }

      submitData.append(
        "nutrition",
        JSON.stringify({
          calories: formData.nutrition.calories || null,
          fat: formData.nutrition.fat || null,
          saturated_fat: formData.nutrition.saturated_fat || null,
          carbohydrates: formData.nutrition.carbohydrates || null,
          sugar: formData.nutrition.sugar || null,
          fiber: formData.nutrition.fiber || null,
          protein: formData.nutrition.protein || null,
          cholesterol: formData.nutrition.cholesterol || null,
          sodium: formData.nutrition.sodium || null,
        })
      );
  
      await axios.post("http://localhost:8000/api/admin/recipes", submitData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
  
      setModalMessage("Recipe added successfully");
      setModalType("success");
      setModalOpen(true);
    } catch (err) {
      console.error("Error adding recipe:", err);
  
      setModalMessage(err.response?.data?.error || "Failed to add recipe");
      setModalType("error");
      setModalOpen(true);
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
            <h2 className="text-lg font-semibold mb-4">Nutrition (Per Serving)</h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">Calories</label>
                <input
                  type="number"
                  step="0.01"
                  name="calories"
                  value={formData.nutrition.calories}
                  onChange={handleNutritionChange}
                  className="border rounded-lg px-4 py-2 w-full"
                  placeholder="e.g. 250"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Fat (g)</label>
                <input
                  type="number"
                  step="0.01"
                  name="fat"
                  value={formData.nutrition.fat}
                  onChange={handleNutritionChange}
                  className="border rounded-lg px-4 py-2 w-full"
                  placeholder="e.g. 12"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Saturated Fat (g)</label>
                <input
                  type="number"
                  step="0.01"
                  name="saturated_fat"
                  value={formData.nutrition.saturated_fat}
                  onChange={handleNutritionChange}
                  className="border rounded-lg px-4 py-2 w-full"
                  placeholder="e.g. 3"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Carbohydrates (g)</label>
                <input
                  type="number"
                  step="0.01"
                  name="carbohydrates"
                  value={formData.nutrition.carbohydrates}
                  onChange={handleNutritionChange}
                  className="border rounded-lg px-4 py-2 w-full"
                  placeholder="e.g. 30"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Sugar (g)</label>
                <input
                  type="number"
                  step="0.01"
                  name="sugar"
                  value={formData.nutrition.sugar}
                  onChange={handleNutritionChange}
                  className="border rounded-lg px-4 py-2 w-full"
                  placeholder="e.g. 8"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Fiber (g)</label>
                <input
                  type="number"
                  step="0.01"
                  name="fiber"
                  value={formData.nutrition.fiber}
                  onChange={handleNutritionChange}
                  className="border rounded-lg px-4 py-2 w-full"
                  placeholder="e.g. 5"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Protein (g)</label>
                <input
                  type="number"
                  step="0.01"
                  name="protein"
                  value={formData.nutrition.protein}
                  onChange={handleNutritionChange}
                  className="border rounded-lg px-4 py-2 w-full"
                  placeholder="e.g. 14"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Cholesterol (mg)</label>
                <input
                  type="number"
                  step="0.01"
                  name="cholesterol"
                  value={formData.nutrition.cholesterol}
                  onChange={handleNutritionChange}
                  className="border rounded-lg px-4 py-2 w-full"
                  placeholder="e.g. 40"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Sodium (mg)</label>
                <input
                  type="number"
                  step="0.01"
                  name="sodium"
                  value={formData.nutrition.sodium}
                  onChange={handleNutritionChange}
                  className="border rounded-lg px-4 py-2 w-full"
                  placeholder="e.g. 320"
                />
              </div>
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
                    className="bg-red-400 hover:bg-red-500 text-white px-3 py-2 rounded-lg transition"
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
                    className="bg-red-400 hover:bg-red-500 text-white px-3 py-2 rounded-lg transition"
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
      <CustomModal
        isOpen={modalOpen}
        message={modalMessage}
        onClose={handleModalClose}
        type={modalType}
      />
    </div>
  );
}