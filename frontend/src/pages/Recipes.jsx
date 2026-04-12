import { useState, useEffect} from "react";
import "../css/recipes.css"
import { useNavigate, useLocation } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

export default function Recipes({ user, setUser }) {

  const [search, setSearch] = useState("");
  const [recipes, setRecipes] = useState([]);

  const navigate = useNavigate();

  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);
  const selectedCategory = queryParams.get("category");

  useEffect(() => {

    fetch("http://localhost:8000/api/recipes")
      .then(res => res.json())
      .then(data => setRecipes(data))
      .catch(err => console.log(err));

  }, []);

  const filteredRecipes = recipes.filter((recipe) => {
    const matchesSearch = recipe.name
      .toLowerCase()
      .includes(search.toLowerCase());
  
    const matchesCategory = selectedCategory
      ? recipe.categories.includes(selectedCategory)
      : true;
  
    return matchesSearch && matchesCategory;
  });

  return (
    <>
      <Navbar user={user} setUser={setUser}/>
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
          {recipes && recipes.length > 0 ? (
            filteredRecipes.map((recipe) => (
              <div key={recipe.id} className="recipe-card">
                <img
                  src={recipe.image ? `http://localhost:8000${recipe.image}` : "/placeholder.png"}
                  alt={recipe.name}
                />
                <h3>{recipe.name}</h3>
                <button
                  onClick={() => navigate(`/recipes/${recipe.id}`)}
                  className="view-btn"
                >
                  View Recipe
                </button>
              </div>
            ))
          ) : (
            <p className="text-center mt-10">Loading recipes...</p>
          )}
</div>
      </div>
      <Footer />
    </>
  );
}