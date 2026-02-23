import { useState } from "react";
import Footer from "../components/Footer";
import "../css/recipes.css"
import { useNavigate, useLocation } from "react-router-dom";
import recipesData from "../data/recipesData";

export default function Recipes() {
  // const recipesData = [
  //   { id: 1, name: "Chicken Biryani", image: "/src/assets/chicken-biryani.jpg" },
  //   { id: 2, name: "Creamy Pasta", image: "/src/assets/CreamyPasta.jpg" },
  //   { id: 3, name: "Mushroom Pizza", image: "/src/assets/mushroompizza.jpg" },
  //   { id: 4, name: "Salmon Salad", image: "/src/assets/salmonsalad.jpg" },
  //   { id: 5, name: "Chocolate Cake", image: "/src/assets/chococake.jpg" },
  //   { id: 6, name: "Grilled Chicken Sandwich", image: "/src/assets/grilledsandwich.jpg" },
  //   { id: 7, name: "Veg Fried Rice", image: "/src/assets/vegfriedrice.jpg" },
  //   { id: 8, name: "Butter Paneer Curry", image: "/src/assets/butterpaneer.jpg" },
  //   { id: 9, name: "Tacos", image: "/src/assets/tacos.jpg" },
  //   { id: 10, name: "Buttermilk Blureberry Pancakes", image: "/src/assets/blueberrypancake.jpg" },
  //   { id: 11, name: "Pork Momo", image: "/src/assets/porkmomos.jpg" },
  //   { id: 12, name: "Salmon Sushi Rolls", image: "/src/assets/salmonsushi.jpg" },
  //   { id: 13, name: "Caesar Salad", image: "/src/assets/ceasersalad.jpg" },
  //   { id: 14, name: "Lasagna", image: "/src/assets/lasagna.jpg" },
  //   { id: 15, name: "Spicy Hakka Noodles", image: "/src/assets/hakkanoodles.jpg" },
  //   { id: 16, name: "Pesto Pasta", image: "/src/assets/pestopasta.jpg" },
  // ];

  const [search, setSearch] = useState("");

  const navigate = useNavigate();

  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);
  const selectedCategory = queryParams.get("category");

  // const filteredRecipes = recipesData.filter((recipe) =>
  //   recipe.name.toLowerCase().includes(search.toLowerCase())
  // );

  const filteredRecipes = recipesData.filter((recipe) => {
    const matchesSearch = recipe.name
      .toLowerCase()
      .includes(search.toLowerCase());
  
    const matchesCategory = selectedCategory
      ? recipe.categories.includes(selectedCategory)
      : true;
  
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="recipes-page">
      <div className="recipes-header">
        <h1>Our Recipes</h1>
        <p>
          Discover a variety of delicious meals made with fresh ingredients
          delivered right to your door.
        </p>

        <div className="search-row">
            <input
                type="text"
                placeholder="Search recipes..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="search-input"
            />

            <button
                className="categories-btn"
                onClick={() => navigate("/categories")}
            >
            See All Categories
            </button>
        </div>
      </div>

      <div className="recipes-grid">
        {filteredRecipes.map((recipe) => (
          <div key={recipe.id} className="recipe-card">
            <img src={recipe.image} alt={recipe.name} />
            <h3>{recipe.name}</h3>
            <button className="view-btn">View Recipe</button>
          </div>
        ))}
      </div>
    </div>
  );
}