import { FaFacebook, FaInstagram, FaTwitter, FaYoutube } from "react-icons/fa";

export default function Footer() {
  return (
    <footer className="bg-white pb-[60px]">
      <div className="max-w-9xl">
        <hr className="h-[1px] bg-gray-200" />

        <div className="flex flex-col items-start gap-2 px-10 pt-5">
          <div className="text-[35px] font-bold text-[#ff6600]">
            🍳 RecipeCart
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