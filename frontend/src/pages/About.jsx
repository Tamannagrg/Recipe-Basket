import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

export default function About({ user, setUser }) {
  return (
    <>
      <Navbar user={user} setUser={setUser}/>
      <div className="bg-gray-50 min-h-screen flex flex-col">

        <div className="flex-grow px-6 md:px-16 py-20 space-y-24">

          {/* Hero Section */}
          <div className="text-center max-w-4xl mx-auto space-y-6">
            <h1 className="text-4xl md:text-5xl font-bold">
              About RecipeBasket
            </h1>
            <p className="text-gray-600 text-xl leading-relaxed">
              RecipeBasket is your all-in-one destination for discovering delicious recipes 
              and getting fresh ingredients delivered straight to your doorstep.
            </p>
          </div>

          {/* Image Section */}
          <div className="flex justify-center">
            <img
              src="/src/assets/about1.jpeg"
              alt="Cooking ingredients"
              className="rounded-2xl shadow-lg w-full max-w-5xl h-[400px] object-cover"
            />
          </div>

          {/* Our Purpose */}
          <div className="max-w-5xl mx-auto grid md:grid-cols-2 gap-12 items-center">
            
            <div className="space-y-6">
              <h2 className="text-4xl font-bold">Our Purpose</h2>
              <p className="text-xl text-gray-600 leading-relaxed">
                We created RecipeBasket to simplify meal planning and grocery shopping.
                Instead of searching for recipes and then separately buying ingredients,
                our platform connects both into one seamless experience.
              </p>
              <p className="text-xl text-gray-600 leading-relaxed">
                With just a few clicks, you can explore curated recipes and have all
                required ingredients delivered to you.
              </p>
            </div>

            <img
              src="/src/assets/about2.jpeg"
              alt="Meal planning"
              className="rounded-2xl shadow-lg h-[350px] w-full object-cover"
            />
          </div>

          {/* How It Helps */}
          <div className="max-w-5xl mx-auto grid md:grid-cols-2 gap-12 items-center">
            
            <img
              src="/src/assets/about3.jpeg"
              alt="Happy cooking"
              className="rounded-2xl shadow-lg h-[350px] w-full object-cover"
            />

            <div className="space-y-6">
              <h2 className="text-4xl font-bold">How It Helps People</h2>
              <p className="text-xl text-gray-600 leading-relaxed">
                RecipeBasket saves time, reduces stress, and eliminates guesswork.
                Whether you're a busy professional, student, or home cook,
                we help you prepare meals effortlessly.
              </p>
              <p className="text-xl text-gray-600 leading-relaxed">
                Our categorized recipes, smart search system, and ingredient delivery
                ensure you always have what you need to cook something amazing.
              </p>
            </div>
          </div>

          {/* Our Motive */}
          <div className="text-center max-w-4xl mx-auto space-y-6">
            <h2 className="text-4xl font-bold">Our Motive</h2>
            <p className="text-xl text-gray-600 leading-relaxed">
              Our mission is to make cooking enjoyable and accessible for everyone.
              We believe good food brings people together, creates memories,
              and improves well-being.
            </p>
            <p className="text-xl text-gray-600 leading-relaxed">
              RecipeBasket is more than just a recipe app — it’s a community
              built around sharing, convenience, and delicious experiences.
            </p>
          </div>

        </div>
      </div>
      <Footer />
    </>
  );
}