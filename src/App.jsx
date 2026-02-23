import { Routes, Route } from "react-router-dom";
import { useState } from "react";
import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import { AuthProvider } from "./context/AuthContext";
import Recipes from "./pages/Recipes";
import Categories from "./pages/Categories";
import About from "./pages/About";
import RecipeDetails from "./pages/recipeDetails";
import CartPage from "./pages/Cart";
import Profile from "./pages/Profile";
import MyOrders from "./pages/MyOrders";
import Footer from "./components/Footer";

function App() {
  const [user, setUser] = useState(null);

  return (
    <AuthProvider>
      <Navbar user={user} setUser={setUser} />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/recipes" element={<Recipes />} />
        <Route path="/categories" element={<Categories />} />
        <Route path="/about" element={<About />} />
        <Route path="/recipe/:id" element={<RecipeDetails />} />
        <Route path="/cart" element={<CartPage />} />
        <Route path="/profile" element={<Profile user={user} />} />
        <Route path="/orders" element={<MyOrders user={user} />} />
      </Routes>
      <Footer />
    </AuthProvider>
  );
}

export default App;