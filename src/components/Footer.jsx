import { FaFacebook, FaInstagram, FaTwitter, FaYoutube } from "react-icons/fa";
import logo from "../assets/logo.png";
export default function Footer() {
  return (
    <footer className="bg-white pb-[60px]">
      <div className="max-w-9xl">
        <hr className="h-[1px] bg-gray-200" />

        <div className="flex flex-col items-start gap-2 px-10 pt-5">
        <div>
          <img
            src={logo}
            alt="RecipeCart Logo"
            className="h-12 w-auto object-contain"
          />
        </div>

          <p className="text-[20px] text-gray-600">
            Follow us on:
          </p>

          <div className="flex gap-6">
            <FaFacebook className="text-[26px] cursor-pointer hover:scale-125 transition" />
            <FaInstagram className="text-[26px] cursor-pointer hover:scale-125 transition" />
            <FaTwitter className="text-[26px] cursor-pointer hover:scale-125 transition" />
            <FaYoutube className="text-[26px] cursor-pointer hover:scale-125 transition" />
          </div>

        </div>
      </div>
    </footer>
  );
}