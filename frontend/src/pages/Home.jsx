import {useState} from "react";
import { useNavigate, Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

export default function Home({ user, setUser }) {
  const navigate = useNavigate();

  const [cartRefreshTrigger, setCartRefreshTrigger] = useState(0);
  
  return (
    <>
      <Navbar user={user} setUser={setUser} cartRefreshTrigger={cartRefreshTrigger}/>

      <div className="home">
        <section className="hero">
          <div className="hero-left">
            <h1>
              Fresh Ingredients,
              <br />
              <span>Delivered to Your Door</span>
            </h1>
  
            <p>
              Choose your favorite recipes and get all ingredients delivered instantly.
              No more missing items, no more grocery store trips!
            </p>

            <div className="hero-buttons">
              <Link to="/recipes" className="btn-primary">
                Browse Recipes →
              </Link>
              <button
                className="btn-secondary" 
                onClick={() => navigate("/about")}
              >
              Learn More
              </button>
            </div>
          </div>
        </section>

        <section className="how-it-works">
          <h2>How It Works</h2>
          <div className="steps">
            <div className="step">
              <h3>1. Choose Recipe</h3>
              <p>Browse from a wide variety of delicious recipes.</p>
            </div>
            <div className="step">
              <h3>2. Add to Cart</h3>
              <p>Add ingredients to your cart.</p>
            </div>
            <div className="step">
              <h3>3. Fast Delivery</h3>
              <p>We deliver fresh ingredients right to your door.</p>
            </div>
          </div>
        </section>

        {/* CRAVING SOMETHING DELICIOUS */}
        <section className="craving">
          <h2>Craving something delicious?</h2>

          <div className="craving-grid">
            {/* Left Big Dish */}
            <div className="big-dish">
              <img src="/src/assets/hotHoneyWings.jpg" alt="Hot Honey Wings" />
              <div className="dish-name">Hot Honey Chicken Wings</div>
            </div>

            {/* Right 4 Smaller Dishes */}
            <div className="small-dishes">
              <div className="small-dish">
                <img src="/src/assets/dumplings.jpg" alt="Dumplings" />
                <div className="dish-name">Pan-fried Pork dumplings</div>
              </div>
              <div className="small-dish">
                <img src="/src/assets/bulgogi.jpeg" alt="Bulgogi" />
                <div className="dish-name">Korean Beef Bulgogi</div>
              </div>
              <div className="small-dish">
                <img src="/src/assets/chickenburrito.jpg" alt="Chicken burrito" />
                <div className="dish-name">Chicken Burrito Bowl</div>
              </div>
              <div className="small-dish">
                <img src="/src/assets/chickpeascurry.jpeg" alt="Chickpea curry" />
                <div className="dish-name">Chickpea Curry</div>
              </div>
            </div>
          </div>
        </section>

          {/* FEATURED RECIPES */}
          <section className="featured">
          <h2>Featured Recipes</h2>

          <div className="featured-cards">
              <div className="recipe-card">
              <img src="/src/assets/tofu-noodles.jpg" alt="Tofu Noodles" />
              <h3>Tofu Noodles</h3>
              <button className="view-btn">View Recipe</button>
              </div>

              <div className="recipe-card">
              <img src="/src/assets/chicken-biryani.jpg" alt="Chicken biryani" />
              <h3>Chicken Biryani</h3>
              <button className="view-btn">View Recipe</button>
              </div>

              <div className="recipe-card">
              <img src="/src/assets/veggie-pizza.jpg" alt="Veggie Pizza" />
              <h3>Veggie Pizza</h3>
              <button className="view-btn">View Recipe</button>
              </div>
          </div>
          </section>
      </div>
      <Footer />
    </>
  );
}