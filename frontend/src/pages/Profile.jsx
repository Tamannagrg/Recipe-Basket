import { useNavigate } from "react-router-dom";
import { useEffect } from "react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

export default function Profile({ user, setUser }) {
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) {
      navigate("/");
    }
  }, [user, navigate]);

  if (!user) return null;

  return (
    <>
      <Navbar user={user} setUser={setUser}/>
      <div className="p-8 max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-8 text-center">My Profile</h1>

        <div className="bg-white shadow-lg rounded-xl p-8 flex flex-col gap-6">
          <div>
            <span className="font-semibold text-gray-600">Name:</span>
            <p className="text-lg">{user.full_name}</p>
          </div>

          <div>
            <span className="font-semibold text-gray-600">Email:</span>
            <p className="text-lg">{user.email}</p>
          </div>

          <div>
            <span className="font-semibold text-gray-600">Account Type:</span>
            <p className="text-lg">Customer</p>
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
}