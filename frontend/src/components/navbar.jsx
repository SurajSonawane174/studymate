import { useState, useEffect } from "react";
import { Menu, ChevronDown, User } from "lucide-react";
import { Link, useNavigate } from "react-router-dom"; 
import NotificationBell from "../pages/Notification/NotificationBell";

const Navbar = () => {
  const navigate = useNavigate();

  const [servicesDropdown, setServicesDropdown] = useState(false);
  const [impLinksDropdown, setImpLinksDropdown] = useState(false);
  const [profileDropdown, setProfileDropdown] = useState(false);

  // 🔐 Get user from localStorage
  const storedUser = localStorage.getItem("mis");
  const user = storedUser ? JSON.parse(storedUser) : null;

  const isLoggedIn = !!user;

  // 🧠 Log current user
  useEffect(() => {
    console.log("Current Logged User:", user);
  }, [user]);

  // 🚪 Logout
  const handleLogout = async () => {
    try {
      await fetch("http://localhost:8080/api/user/logout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
      });

      localStorage.removeItem("mis");
      setProfileDropdown(false);
      window.location.href = "/login";
    } catch (err) {
      console.error("Logout failed", err);
    }
  };

  return (
    <nav className="bg-black text-white p-4 shadow-lg flex justify-between items-center fixed top-0 left-0 w-full z-50">

      {/* Left Section */}
      <div className="flex items-center space-x-2">
        <Menu className="w-6 h-6 cursor-pointer hover:text-gray-400" />
        <span className="font-bold text-lg">MySite</span>
      </div>

      {/* Middle Menu */}
      <div className="hidden md:flex space-x-6">
        <Link to="/" className="hover:text-gray-400">Home</Link>

        {/* Services */}
        <div
          className="relative"
          onMouseEnter={() => setServicesDropdown(true)}
          onMouseLeave={() => setServicesDropdown(false)}
        >
          <button className="flex items-center space-x-1 hover:text-gray-400">
            <span>Services</span>
            <ChevronDown className={`w-5 h-5 ${servicesDropdown ? "rotate-180" : ""}`} />
          </button>

          {servicesDropdown && (
            <div className="absolute w-40 bg-gray-900 rounded-lg shadow-md py-2">
              <Link to="/web-development" className="block px-4 py-2 hover:bg-gray-800">Web Development</Link>
              <Link to="/app-development" className="block px-4 py-2 hover:bg-gray-800">App Development</Link>
              <Link to="/seo-optimization" className="block px-4 py-2 hover:bg-gray-800">SEO</Link>
            </div>
          )}
        </div>

        <Link to="/hackathon" className="hover:text-gray-400">Hackathons</Link>
        <Link to="/notice" className="hover:text-gray-400">Notices</Link>
        <Link to="/events" className="hover:text-gray-400">Events</Link>
        <Link to="/academic-profile" className="hover:text-gray-400">Academics</Link>
      </div>

      {/* Right Section */}
      <div className="flex items-center gap-4">

        {/* 🔔 Notification Bell */}
        {isLoggedIn && (
          <NotificationBell userId={user?._id || user} />
        )}

        {/* 👤 Profile */}
        {!isLoggedIn ? (
          <Link
            to="/login"
            className="flex items-center justify-center w-10 h-10 rounded-full bg-gray-800 hover:bg-gray-700"
          >
            <User className="w-5 h-5 text-white" />
          </Link>
        ) : (
          <div className="relative">
            <button
              onClick={() => setProfileDropdown(!profileDropdown)}
              className="flex items-center justify-center w-10 h-10 rounded-full bg-gray-800 hover:bg-gray-700"
            >
              <User className="w-5 h-5 text-white" />
            </button>

            {profileDropdown && (
              <div className="absolute right-0 mt-2 w-40 bg-gray-900 rounded-lg shadow-md py-2">
                <Link to="/profile" className="block px-4 py-2 hover:bg-gray-800">
                  My Profile
                </Link>
                <button
                  onClick={handleLogout}
                  className="w-full text-left px-4 py-2 text-red-400 hover:bg-gray-800"
                >
                  Logout
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;