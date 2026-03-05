import { useState } from "react";
import { useParams } from "react-router-dom";
import recipesData from "../data/recipesData";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

export default function RecipeDetails({ user, setUser }) {
  const { id } = useParams();
  const recipe = recipesData.find((r) => r.id === parseInt(id));

  // Cart state
  const [cartCount, setCartCount] = useState(0);
  const [addedMessage, setAddedMessage] = useState("");

  if (!recipe) {
    return <div className="p-8 text-center text-xl">Recipe not found!</div>;
  }

  const handleAddIngredients = () => {
    setCartCount(cartCount + recipe.ingredients.length);
    setAddedMessage("Ingredients added to cart!");
    // Hide message after 2 second
    setTimeout(() => setAddedMessage(""), 2000);
  };

  return (
    <>
      <Navbar user={user} setUser={setUser}/>
      <div className="p-8 max-w-6xl mx-auto flex flex-col lg:flex-row gap-8">
        {/* Left side: Image + Instructions */}
        <div className="lg:w-1/2 flex flex-col gap-6">
          <img
            src={recipe.image}
            alt={recipe.name}
            className="w-full h-auto rounded-lg shadow-md object-cover"
          />

          <div>
            <h2 className="text-2xl font-bold mb-4">Instructions</h2>
            <p className="text-gray-700 whitespace-pre-line">{recipe.instructions}</p>
          </div>
        </div>

        {/* Right side: Ingredients */}
        <div className="lg:w-1/2 bg-white p-6 rounded-lg shadow-md flex flex-col gap-4">
          <h2 className="text-2xl font-bold mb-4">Ingredients</h2>
          <ul className="list-disc list-inside text-gray-700">
            {recipe.ingredients.map((item, idx) => (
              <li key={idx} className="mb-2">{item}</li>
            ))}
          </ul>

          {/* Add to Cart Button */}
          <button
            onClick={handleAddIngredients}
            className="mt-4 px-4 py-2 bg-orange-500 text-white rounded hover:bg-orange-600"
          >
            Add Ingredients
          </button>

          {/* Added Message */}
          {addedMessage && (
            <p className="mt-2 text-green-600 font-medium">{addedMessage}</p>
          )}

          {/* Cart Count */}
          <p className="mt-2 text-gray-700 font-medium">
            Items in Cart: <span className="font-bold">{cartCount}</span>
          </p>
        </div>
      </div>
      <Footer />
    </>
  );
}