import { Routes, Route } from "react-router-dom";
import { useEffect, useState } from "react";
import axios from "axios";
import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Recipes from "./pages/Recipes";
import Categories from "./pages/Categories";
import About from "./pages/About";
import RecipeDetails from "./pages/recipeDetails";
import CartPage from "./pages/Cart";
import Profile from "./pages/Profile";
import MyOrders from "./pages/MyOrders";
import Footer from "./components/Footer";

axios.defaults.withCredentials = true;

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUser = async () => {
      try{
        const res = await axios.get("http://localhost:8000/api/auth/me")
        setUser(res.data.user);
      } catch (err){
        setUser(null);
      } finally {
        setLoading(false);
      }
    }
    fetchUser();
  }, []);

  if (loading){
    return <div>Loading...</div>;
  }

  return (
    <>
      <Navbar user={user} setUser={setUser} />
      <Routes>
        <Route path="/" element={<Home />} />

        <Route path="/login" element={user ? <Navigate tp="/" /> : <Login setUser={setUser} />} />
        <Route path="/register" element={user ? <Navigate tp="/" /> : <Register setUser={setUser} />} />

        <Route path="/recipes" element={<Recipes />} />
        <Route path="/categories" element={<Categories />} />
        <Route path="/about" element={<About />} />
        <Route path="/recipe/:id" element={<RecipeDetails />} />
        <Route path="/cart" element={<CartPage />} />

        {/* Protected Routes */}
        <Route path="/profile" element={<Profile user={user} />} />
        <Route path="/orders" element={<MyOrders user={user} />} />
      </Routes>
      <Footer />
    </>
  );
}

export default App;