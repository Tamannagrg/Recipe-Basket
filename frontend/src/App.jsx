import { Routes, Route, Navigate } from "react-router-dom";
import { useEffect, useState } from "react";
import axios from "axios";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Recipes from "./pages/Recipes";
import Categories from "./pages/Categories";
import About from "./pages/About";
import RecipeDetails from "./pages/RecipeDetails";
import CartPage from "./pages/Cart";
import Profile from "./pages/Profile";
import MyOrders from "./pages/MyOrders";
import AdminDashboard from "./pages/admin/Dashboard";

axios.defaults.withCredentials = true;

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUser = async () => {
      try{
        const res = await axios.get("http://localhost:8000/api/auth/me")
        setUser(res.data);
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
      {/* <Navbar user={user} setUser={setUser} /> */}
      <Routes>
        <Route
          path="/"
          element={
            user?.role?.toLowerCase() === "admin"
              ? <Navigate to="/admin/dashboard" />
              : <Home user={user} setUser={setUser}/>
          }
        />

        <Route path="/login" element={!user ? <Login setUser={setUser} /> : <Navigate to="/" />} />
        <Route path="/register" element={!user ? <Register setUser={setUser} /> : <Navigate to="/" />} />

        <Route path="/recipes" element={<Recipes user={user} setUser={setUser}/>} />
        <Route path="/categories" element={<Categories user={user} setUser={setUser}/>} />
        <Route path="/about" element={<About user={user} setUser={setUser}/>} />
        <Route path="/recipe/:id" element={<RecipeDetails user={user} setUser={setUser}/>} />
        <Route path="/cart" element={<CartPage user={user} setUser={setUser}/>} />

        {/* Protected Routes */}
        <Route path="/profile" element={<Profile user={user} />} />
        <Route path="/orders" element={<MyOrders user={user} />} />

        {/* Admin Pages*/}
        {/* <Route path="/admin/dashboard" element={<AdminDashboard />} /> */}

        <Route
          path="/admin/dashboard"
          element={
            user?.role?.toLowerCase() === "admin"
              ? <AdminDashboard />
              : <Navigate to="/" />
          }
        />
      </Routes>
      {/* <Footer /> */}
    </>
  );
}

export default App;