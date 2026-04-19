import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import Sidebar from "./Sidebar";

export default function Recipes({ setUser }) {
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const recipesPerPage = 10;

  const navigate = useNavigate();

  useEffect(() => {
    fetchRecipes();
  }, []);

  const fetchRecipes = async () => {
    try {
      setLoading(true);
      const res = await axios.get("http://localhost:8000/api/admin/recipes");
      setRecipes(res.data || []);
    } catch (err) {
      console.error("Error fetching recipes:", err);
    } finally {
      setLoading(false);
    }
  };

  const totalPages = Math.ceil(recipes.length / recipesPerPage);
  const startIndex = (currentPage - 1) * recipesPerPage;
  const endIndex = startIndex + recipesPerPage;
  const currentRecipes = recipes.slice(startIndex, endIndex);

  const handlePageChange = (pageNumber) => {
    setCurrentPage(pageNumber);
  };

  const handlePrevious = () => {
    if (currentPage > 1) setCurrentPage((prev) => prev - 1);
  };

  const handleNext = () => {
    if (currentPage < totalPages) setCurrentPage((prev) => prev + 1);
  };

  return (
    <div className="min-h-screen">
      <Sidebar setUser={setUser} />

      <div className="ml-64 h-screen flex flex-col p-6 md:p-8">
        <div className="flex items-center justify-between mb-6 shrink-0">
          <h1 className="text-4xl font-bold">All Recipes</h1>

          <button
            onClick={() => navigate("/admin/recipes/add")}
            className="bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-lg"
          >
            Add Recipe
          </button>
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto">
          <div className="overflow-x-auto bg-white shadow-md rounded-lg">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-orange-100 sticky top-0 z-10">
                <tr>
                  <th className="w-20 px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider whitespace-nowrap">
                    SNo.
                  </th>
                  <th className="min-w-[220px] px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">
                    Name
                  </th>
                  <th className="w-32 px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider whitespace-nowrap">
                    Cooking Time
                  </th>
                  <th className="min-w-[160px] px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider whitespace-nowrap">
                    Author
                  </th>
                  <th className="w-36 px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider whitespace-nowrap">
                    Created On
                  </th>
                  <th className="w-36 px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider whitespace-nowrap">
                    Updated On
                  </th>
                  <th className="w-36 px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider whitespace-nowrap">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody className="bg-white divide-y divide-gray-200">
                {loading ? (
                  <tr>
                    <td colSpan="7" className="px-6 py-4 text-center text-gray-500">
                      Loading...
                    </td>
                  </tr>
                ) : recipes.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="px-6 py-4 text-center text-gray-500">
                      No recipes found
                    </td>
                  </tr>
                ) : (
                  currentRecipes.map((recipe, index) => (
                    <tr key={recipe.recipe_id} className="hover:bg-orange-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                        {startIndex + index + 1}
                      </td>

                      <td className="px-6 py-4 text-sm text-gray-700">
                        <span className="font-medium">{recipe.recipe_name}</span>
                      </td>

                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                        {recipe.cooking_time}
                      </td>

                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                        {recipe.author_name}
                      </td>

                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                        {new Date(recipe.created_at).toLocaleDateString()}
                      </td>

                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                        {new Date(recipe.updated_at).toLocaleDateString()}
                      </td>

                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() =>
                              navigate(`/admin/recipes/view/${recipe.recipe_id}`)
                            }
                            className="px-3 py-1.5 rounded bg-blue-400 hover:bg-blue-500 text-white text-sm"
                          >
                            View
                          </button>

                          <button
                            onClick={() =>
                              navigate(`/admin/recipes/edit/${recipe.recipe_id}`)
                            }
                            className="px-3 py-1.5 rounded bg-[#53D769] hover:bg-green-600 text-white text-sm"
                          >
                            Edit
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {!loading && recipes.length > 0 && (
          <div className="shrink-0 pt-4 flex items-center justify-between gap-2 bg-white">
            <p className="text-sm text-gray-600">
              Showing {startIndex + 1} to {Math.min(endIndex, recipes.length)} of{" "}
              {recipes.length}
            </p>

            <div className="flex gap-2 justify-end">
              <button
                onClick={handlePrevious}
                disabled={currentPage === 1}
                className="text-sm font-medium text-gray-600 hover:text-orange-500 disabled:opacity-50"
              >
                &lt;
              </button>

              {[...Array(totalPages)].map((_, index) => {
                const pageNumber = index + 1;
                return (
                  <button
                    key={pageNumber}
                    onClick={() => handlePageChange(pageNumber)}
                    className={`text-sm font-medium px-2 ${
                      currentPage === pageNumber
                        ? "text-orange-500"
                        : "text-gray-600 hover:text-orange-500"
                    }`}
                  >
                    {pageNumber}
                  </button>
                );
              })}

              <button
                onClick={handleNext}
                disabled={currentPage === totalPages}
                className="text-sm font-medium text-gray-600 hover:text-orange-500 disabled:opacity-50"
              >
                &gt;
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}