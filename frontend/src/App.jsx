import { Routes, Route, Navigate } from "react-router-dom";
import { useEffect, useState } from "react";
import axios from "axios";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Recipes from "./pages/Recipes";
import Categories from "./pages/Categories";
import About from "./pages/About";
import ContactUs from "./pages/ContactUs";
import RecipeDetails from "./pages/RecipeDetails";
import CartPage from "./pages/Cart";
import Profile from "./pages/MyProfile";
import MyOrders from "./pages/MyOrders";
import Checkout from "./pages/Checkout";
import OrderSuccess from "./pages/OrderSuccess";

import AdminDashboard from "./pages/admin/Dashboard";
import Users from "./pages/admin/Users";
import AdminRecipes from "./pages/admin/Recipes";
import Products from "./pages/admin/Products";
import Orders from "./pages/admin/Orders";
import OrderDetails from "./pages/admin/OrderDetails";
import Inventory from "./pages/admin/Inventory";
import Purchases from "./pages/admin/Purchases";
import Suppliers from "./pages/admin/Suppliers";
import SupportRequests from "./pages/admin/SupportRequests";
import Settings from "./pages/admin/Settings";
import AdminAccount from "./pages/admin/AdminAccount";
import AdminPassword from "./pages/admin/AdminPassword";
import SalesReport from "./pages/admin/SalesReport";
import PurchaseReport from "./pages/admin/PurchaseReport";

import AddRecipe from "./pages/admin/AddRecipe";
import EditRecipe from "./pages/admin/EditRecipe";
import ViewRecipe from "./pages/admin/ViewRecipe";
import AddPurchase from "./pages/admin/AddPurchase";
import PaymentSuccess from "./pages/PaymentSuccess";
import PaymentFailed from "./pages/PaymentFailed";
import AddSupplier from "./pages/admin/AddSupplier";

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
        <Route path="/contact" element={<ContactUs user={user} setUser={setUser}/>} />
        <Route path="/recipes/:id" element={<RecipeDetails user={user} setUser={setUser}/>} />
        <Route path="/cart" element={<CartPage user={user} setUser={setUser}/>} />
        <Route path="/checkout" element={<Checkout user={user} setUser={setUser}/>} />
        <Route path="/order-success" element={<OrderSuccess user={user} setUser={setUser} />} />

        <Route path="/payment-success" element={<PaymentSuccess user={user} setUser={setUser} />} />
        <Route path="/payment-failed" element={<PaymentFailed user={user} setUser={setUser} />} />

        {/* Protected Routes */}
        <Route path="/profile" element={<Profile user={user} setUser={setUser}/>} />
        <Route path="/orders" element={<MyOrders user={user} setUser={setUser}/>} />

        {/* Admin Pages*/}
        <Route
          path="/admin/dashboard"
          element={
            user?.role?.toLowerCase() === "admin"
              ? <AdminDashboard setUser={setUser} />
              : <Navigate to="/" />
          }
        />
        <Route path="/admin/users" element={<Users setUser={setUser} />} />
        <Route path="/admin/recipes" element={<AdminRecipes setUser={setUser} />} />
        <Route path="/admin/products" element={<Products setUser={setUser} />} />
        <Route path="/admin/orders" element={<Orders setUser={setUser} />} />
        <Route path="/admin/orders/:order_id" element={<OrderDetails setUser={setUser} />} />
        <Route path="/admin/inventory" element={<Inventory setUser={setUser} />} />
        <Route path="/admin/purchases" element={<Purchases setUser={setUser} />} />
        <Route path="/admin/suppliers" element={<Suppliers setUser={setUser} />} />
        <Route path="/admin/contact-messages" element={<SupportRequests setUser={setUser} />} />
        <Route path="/admin/settings" element={<Settings setUser={setUser}/>} />
        <Route path="/admin/settings/account" element={<AdminAccount user={user} setUser={setUser} />} />
        <Route path="/admin/settings/password" element={<AdminPassword setUser={setUser} />} />
        <Route path="/admin/reports/sales" element={<SalesReport/>} />
        <Route path="/admin/reports/purchase" element={<PurchaseReport/>} />

        <Route path="/admin/recipes/add" element={<AddRecipe setUser={setUser} />} />
        <Route path="/admin/recipes/edit/:id" element={<EditRecipe setUser={setUser} />} />
        <Route path="/admin/recipes/view/:id" element={<ViewRecipe setUser={setUser} />} />
        <Route path="/admin/purchases/add" element={<AddPurchase setUser={setUser} />} />
        <Route path="/admin/suppliers/add" element={<AddSupplier setUser={setUser} />} />
      </Routes>
      {/* <Footer /> */}
    </>
  );
}

export default App;