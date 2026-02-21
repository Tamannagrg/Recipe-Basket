import { Link } from "react-router-dom";

export default function Home() {
  return (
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
            <button className="btn-secondary">Learn More</button>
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
            <p>Ingredients automatically added to your cart.</p>
          </div>
          <div className="step">
            <h3>3. Fast Delivery</h3>
            <p>We deliver fresh ingredients right to your door.</p>
          </div>
        </div>
      </section>
    </div>
  );
}