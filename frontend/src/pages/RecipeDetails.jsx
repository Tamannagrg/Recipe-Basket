import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

export default function RecipeDetails() {

  const { id } = useParams();

  const [recipe,setRecipe] = useState(null);
  const [ingredients,setIngredients] = useState([]);
  const [steps,setSteps] = useState([]);
  const [nutrition,setNutrition] = useState(null);
  const [servingSize, setServingSize] = useState(2);

  // Format ingredient quantity
  const formatQuantity = (qty) => {
    // Convert to number first
    const num = parseFloat(qty);
    if (isNaN(num)) return "";      // handles null, undefined, or invalid strings
    if (Number.isInteger(num)) return num.toString();  // whole number
    return num.toString();           // decimal like 1.5
  };

  // Function to adjust quantities
  const adjustQuantity = (quantity) => {
    // quantity could be a string like "500g" or "2 tbsp"
    // We'll separate number and unit
    const match = quantity.match(/^([\d.\/]+)\s*(.*)$/); // match number + unit
    if (!match) return quantity;

    let [_, numStr, unit] = match;

    // Handle fractions like "1/2"
    let num;
    if (numStr.includes("/")) {
      const [a, b] = numStr.split("/").map(Number);
      num = a / b;
    } else {
      num = parseFloat(numStr);
    }

    const newNum = (num * servingSize) / 2; // scale according to selected serving
    return `${newNum} ${unit}`;
  };

  useEffect(()=>{

    fetch(`http://localhost:8000/api/recipes/${id}`)
    .then(res=>res.json())
    .then(data=>{
      setRecipe(data.recipe);
      setIngredients(data.ingredients);
      setSteps(data.steps);
      setNutrition(data.nutrition);
    })
  },[id])

  if(!recipe) return <p>Loading...</p>

  return(
    <>
    <Navbar/>

    <div className="max-w-6xl mx-auto p-8">

      {/* IMAGE */}
      <img 
      src={recipe.image}
      alt={recipe.recipe_name}
      className="w-full h-100 object-cover rounded-lg"
      />

      {/* TITLE */}
      <h1 className="text-5xl font-bold mt-6">
        {recipe.recipe_name}
      </h1>

      <div className="my-4">
        <p>
          <span className="font-semibold text-xl">By: {recipe.author_name || "Unknown"} </span>
        </p>
        <p className="text-gray-600">
          Updated on: {recipe.updated_at.split("T")[0]}
        </p>
      </div>

      {/* DESCRIPTION */}
      <p className="text-black-600 text-lg mt-4">
        {recipe.description}
      </p>

      <div className="flex gap-10 mt-10 text-black-600">
        <div className="flex flex-col">
          <span className="font-semibold">Cooking time</span>
          <span>{recipe.cooking_time}</span>
        </div>

        <div className="flex flex-col">
          <span className="font-semibold">Servings</span>
          <span>{recipe.base_servings}</span>
        </div>
      </div>

      {/* INGREDIENTS + STEPS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-12 mt-12">

        {/* Instructions */}
        <div className="md:col-span-2">
          <h2 className="text-2xl font-semibold mb-4">Instructions</h2>
          <ol className="space-y-4 list-decimal ml-6 text-gray-700 leading-relaxed">
            {steps.map(step=>(
              <li key={step.step_number}>{step.instruction}</li>
            ))}
          </ol>
        </div>
        
        {/* Ingredients + Nutrition + Add to Cart */}
        <div className="md:col-span-1 sticky top-24 self-start">
          <div className="bg-gray-50 p-6 rounded-l shadow-md">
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
              {ingredients.map((ing,index)=>(
                <li key={index}>
                  {adjustQuantity(ing.quantity)}{ing.unit} {ing.ingredient_name}
                </li>
              ))}
            </ul>

            <button className="mt-6 w-full bg-orange-500 hover:bg-orange-600 transition text-white px-6 py-3 rounded-lg">
              Add Items to Cart
            </button>
          </div>

          {nutrition && (
            <div className="mt-10">
              <div className="bg-gray-50 p-6 rounded-l shadow-md">
                <h2 className="text-xl font-semibold mb-4">Nutrition (per serving)</h2>
                <div className="grid grid-cols-1 gap-2 text-gray-700">
                  <p>Calories: {nutrition.calories}kcal</p>
                  <p>Fat: {nutrition.fat}g</p>
                  <p>Saturated Fat: {nutrition.saturated_fat}g</p>
                  <p>Carbs: {nutrition.carbohydrates}g</p>
                  <p>Sugar: {nutrition.sugar}g</p>
                  <p>Fiber: {nutrition.fiber}g</p>
                  <p>Protein: {nutrition.protein}g</p>
                  <p>Cholesterol: {nutrition.cholesterol}mg</p>
                  <p>Sodium: {nutrition.sodium}mg</p>
                </div>
              </div>
            </div>
          )}

        </div>

      </div>


    </div>

    <Footer/>
    </>
  )
}