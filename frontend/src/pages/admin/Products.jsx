import { useEffect, useState } from "react";
import axios from "axios";
import Sidebar from "./Sidebar";

export default function Products({ setUser }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);

  const [editingProductId, setEditingProductId] = useState(null);
  const [selectedImage, setSelectedImage] = useState(null);
  const [savingImage, setSavingImage] = useState(false);

  const productsPerPage = 12;

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const res = await axios.get("http://localhost:8000/api/admin/products");
      setProducts(res.data || []);
    } catch (err) {
      console.error("Error fetching products:", err);
    } finally {
      setLoading(false);
    }
  };

  const totalPages = Math.ceil(products.length / productsPerPage);
  const startIndex = (currentPage - 1) * productsPerPage;
  const endIndex = startIndex + productsPerPage;
  const currentProducts = products.slice(startIndex, endIndex);

  const handlePageChange = (pageNumber) => {
    setCurrentPage(pageNumber);
    setEditingProductId(null);
    setSelectedImage(null);
  };

  const handlePrevious = () => {
    if (currentPage > 1) {
      setCurrentPage((prev) => prev - 1);
      setEditingProductId(null);
      setSelectedImage(null);
    }
  };

  const handleNext = () => {
    if (currentPage < totalPages) {
      setCurrentPage((prev) => prev + 1);
      setEditingProductId(null);
      setSelectedImage(null);
    }
  };

  const handleEditClick = (productId) => {
    setEditingProductId(productId);
    setSelectedImage(null);
  };

  const handleCancelEdit = () => {
    setEditingProductId(null);
    setSelectedImage(null);
  };

  const handleSaveImage = async (productId) => {
    if (!selectedImage) {
      alert("Please select an image first");
      return;
    }

    try {
      setSavingImage(true);

      const formData = new FormData();
      formData.append("image", selectedImage);

      await axios.put(
        `http://localhost:8000/api/admin/products/${productId}/image`,
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );

      await fetchProducts();
      handleCancelEdit();
      alert("Product image updated successfully");
    } catch (err) {
      console.error("Error updating product image:", err);
      alert(err.response?.data?.error || "Failed to update product image");
    } finally {
      setSavingImage(false);
    }
  };

  return (
    <div className="min-h-screen">
      <Sidebar setUser={setUser} />

      <div className="ml-64 h-screen flex flex-col p-6 md:p-8">
        <h1 className="text-4xl font-bold mb-6 shrink-0">Store Products</h1>

        <div className="flex-1 min-h-0 overflow-y-auto">
          <div className="overflow-x-auto bg-white shadow-md rounded-lg">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-orange-100 sticky top-0 z-10">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">
                    Ingredient
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">
                    Brand
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">
                    Weight
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">
                    Selling Price
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">
                    Stock
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">
                    Action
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
                ) : products.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="px-6 py-4 text-center text-gray-500">
                      No products found
                    </td>
                  </tr>
                ) : (
                  currentProducts.map((product) => (
                    <>
                      <tr key={product.product_id} className="hover:bg-orange-50">
                        <td className="px-6 py-4 text-sm text-gray-700">
                          <div className="flex items-center gap-3">
                            {product.image ? (
                              <img
                                src={`http://localhost:8000${product.image}`}
                                alt={product.ingredient_name}
                                className="w-12 h-12 rounded-md object-cover shrink-0"
                              />
                            ) : (
                              <div className="w-12 h-12 rounded-md bg-gray-100 flex items-center justify-center text-[10px] text-gray-400 shrink-0">
                                No image
                              </div>
                            )}

                            <span className="whitespace-nowrap">
                              {product.ingredient_name}
                            </span>
                          </div>
                        </td>

                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                          {product.brand_name}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                          {product.weight}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                          Rs. {product.price}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                          {product.stock_quantity}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm">
                          {product.stock_status === "out_of_stock" ? (
                            <span className="px-3 py-1 rounded-full bg-red-100 text-red-700 text-xs font-medium">
                              Out of Stock
                            </span>
                          ) : product.stock_status === "low_stock" ? (
                            <span className="px-3 py-1 rounded-full bg-yellow-100 text-yellow-700 text-xs font-medium">
                              Low Stock
                            </span>
                          ) : (
                            <span className="px-3 py-1 rounded-full bg-green-100 text-green-700 text-xs font-medium">
                              In Stock
                            </span>
                          )}
                        </td>

                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                          <button
                            onClick={() => handleEditClick(product.product_id)}
                            className="bg-[#53D769] hover:bg-green-600  text-white px-3 py-1 rounded"
                          >
                            Edit Image
                          </button>
                        </td>
                      </tr>

                      {editingProductId === product.product_id && (
                        <tr>
                          <td colSpan="7" className="px-6 py-4 bg-orange-50">
                            <div className="flex flex-col md:flex-row md:items-center gap-4">
                              <div className="w-full md:w-auto">
                                <label className="block text-sm font-medium mb-2">
                                  Select New Image
                                </label>
                                <input
                                  type="file"
                                  accept="image/*"
                                  onChange={(e) => setSelectedImage(e.target.files[0])}
                                  className="border rounded-lg px-3 py-2 w-full"
                                />
                              </div>

                              <div className="flex gap-3">
                                <button
                                  onClick={() => handleSaveImage(product.product_id)}
                                  disabled={savingImage}
                                  className="bg-blue-400 hover:bg-blue-500 text-white px-4 py-2 rounded-lg"
                                >
                                  {savingImage ? "Saving..." : "Save Image"}
                                </button>

                                <button
                                  onClick={handleCancelEdit}
                                  className="bg-gray-400 hover:bg-gray-500 text-white px-4 py-2 rounded-lg"
                                >
                                  Cancel
                                </button>
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {!loading && products.length > 0 && (
          <div className="shrink-0 pt-4 flex items-center justify-end gap-2 bg-white">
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
        )}
      </div>
    </div>
  );
}