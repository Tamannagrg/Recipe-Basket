import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

export default function Categories({ user, setUser }) {
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    fetch("http://localhost:8000/api/categories")
      .then(res => res.json())
      .then(data => setCategories(data))
      .catch(err => console.log(err));
  }, []);

  return (
    <>
      <Navbar user={user} setUser={setUser}/>
      <div className="bg-gray-50 min-h-screen flex flex-col">
        
        {/* Page Content */}
        <div className="flex-grow flex flex-col items-center px-6 md:px-16 py-16">
          
          {/* Header Section */}
          <div className="text-center max-w-3xl mb-7">
            <h1 className="text-4xl md:text-5xl font-bold mb-6">
              Explore Our Categories
            </h1>
            <p className="text-gray-600 text-lg leading-relaxed">
              Discover a wide range of recipe categories tailored to your taste.
              Whether you're craving something sweet, healthy, comforting, or
              protein-packed, we have something delicious waiting for you.
              Choose a category and start cooking today!
            </p>
          </div>

          {/* Categories Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-10 justify-center">
            {categories.length === 0 ? (
              <p>Loading categories...</p>
            ) : (
              categories.map((cat) => (
                <div
                  key={cat.category_id}
                  onClick={() => navigate(`/recipes?category=${cat.category_name}`)}
                  className="bg-white p-10 rounded-2xl text-center font-semibold text-lg shadow-md hover:shadow-xl transition duration-300 cursor-pointer hover:-translate-y-2"
                >
                  {cat.category_name}
                </div>
              ))
            )}
          </div>

        </div>

      </div>
      <Footer />
    </>
  );
}