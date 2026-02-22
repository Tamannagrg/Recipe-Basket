import { FaFacebook, FaInstagram, FaTwitter, FaYoutube } from "react-icons/fa";

export default function Footer() {
    return (
      <footer className="footer">
        <hr className="footer-line" />
  
        <div className="footer-content">
          <div className="footer-logo">
            🍳 <span>RecipeCart</span>
          </div>
  
          <p className="follow-text">Follow us on:</p>
  
          <div className="social-icons">
          <div className="social-icons">
            <FaFacebook />
            <FaInstagram />
            <FaTwitter />
            <FaYoutube />
          </div>
          </div>
        </div>
      </footer>
    );
  }