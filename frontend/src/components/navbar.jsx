import { useState } from "react";
import { Menu, ChevronDown, User } from "lucide-react";
import { Link, useNavigate } from "react-router-dom"; 

const Navbar = () => {
  const navigate = useNavigate();
  const [servicesDropdown, setServicesDropdown] = useState(false);
  const [impLinksDropdown, setImpLinksDropdown] = useState(false);
  const [profileDropdown, setProfileDropdown] = useState(false);
  
  // REAL AUTH STATE: Check if MIS exists in localStorage to determine login state
  const isLoggedIn = !!localStorage.getItem("mis");

  const handleLogout = async () => {
    try {
      // Call your backend logout route to clear the session cookie
      const response = await fetch("http://localhost:8080/api/user/logout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include", // CRITICAL for Passport.js session clearing
      });
      
      if (!response.ok) {
        console.error("Failed to logout on the server");
      }

      // Clear local state
      localStorage.removeItem("mis");
      setProfileDropdown(false);
      
      // Redirect to login page and force a re-render
      window.location.href = "/login";
    } catch (err) {
      console.error("Logout failed", err);
    }
  };

  return (
    <nav className="bg-black text-white p-4 shadow-lg flex justify-between items-center fixed top-0 left-0 w-full z-50">
      {/* Leftmost Icon */}
      <div className="flex items-center space-x-2">
        <Menu className="w-6 h-6 cursor-pointer hover:text-gray-400" />
        <span className="font-bold text-lg">MySite</span>
      </div>

      {/* Menu Items */}
      <div className="hidden md:flex space-x-6">
        <Link to="/" className="hover:text-gray-400">
          Home
        </Link>

        {/* Services Dropdown */}
        <div
          className="relative"
          onMouseEnter={() => setServicesDropdown(true)}
          onMouseLeave={() => setServicesDropdown(false)}
        >
          <button className="flex items-center space-x-1 hover:text-gray-400">
            <span>Services</span>
            <ChevronDown
              className={`w-5 h-5 transition-transform ${
                servicesDropdown ? "rotate-180" : "rotate-0"
              }`}
            />
          </button>
          {servicesDropdown && (
            <div className="absolute left-0 mt-0 w-40 bg-gray-900 text-white rounded-lg shadow-md py-2 border border-gray-700 z-50">
              <Link to="/web-development" className="block px-4 py-2 hover:bg-gray-800">
                Web Development
              </Link>
              <Link to="/app-development" className="block px-4 py-2 hover:bg-gray-800">
                App Development
              </Link>
              <Link to="/seo-optimization" className="block px-4 py-2 hover:bg-gray-800">
                SEO Optimization
              </Link>
            </div>
          )}
        </div>

        <Link to="/hackathon" className="hover:text-gray-400">
          Hackathons
        </Link>
        <Link to="/notice" className="hover:text-gray-400">
          Notices
        </Link>
        <Link to="/events" className="hover:text-gray-400">
          Events
        </Link>
        <Link to="/academic-profile" className="hover:text-gray-400">
          Acadmics
        </Link>

        {/* Important Links Dropdown */}
        <div
          className="relative"
          onMouseEnter={() => setImpLinksDropdown(true)}
          onMouseLeave={() => setImpLinksDropdown(false)}
        >
          <button className="flex items-center space-x-1 hover:text-gray-400">
            <span>Important Links</span>
            <ChevronDown
              className={`w-5 h-5 transition-transform ${
                impLinksDropdown ? "rotate-180" : "rotate-0"
              }`}
            />
          </button>
          {impLinksDropdown && (
            <div className="absolute left-0 mt-0 w-40 bg-gray-900 text-white rounded-lg shadow-md py-2 border border-gray-700 z-50">
              <a href="https://moodle.coep.org.in/moodle/login/index.php" target="_blank" rel="noopener noreferrer" className="block px-4 py-2 hover:bg-gray-800">
                Moodle
              </a>
              <a href="http://portal.coep.org.in:9093/SignUp?ReturnUrl=%2f" target="_blank" rel="noopener noreferrer" className="block px-4 py-2 hover:bg-gray-800">
                MIS
              </a>
            </div>
          )}
        </div>
      </div>

      {/* Rightmost Profile Section */}
      <div className="relative">
        {!isLoggedIn ? (
          /* NOT LOGGED IN: Icon acts as a direct link to the login page */
          <Link 
            to="/login" 
            className="flex items-center justify-center w-10 h-10 rounded-full bg-gray-800 hover:bg-gray-700 transition-colors focus:outline-none focus:ring-2 focus:ring-gray-500"
          >
            <User className="w-5 h-5 text-white" />
          </Link>
        ) : (
          /* LOGGED IN: Icon acts as a button to toggle the profile menu */
          <>
            <button 
              onClick={() => setProfileDropdown(!profileDropdown)}
              className="flex items-center justify-center w-10 h-10 rounded-full bg-gray-800 hover:bg-gray-700 transition-colors focus:outline-none focus:ring-2 focus:ring-gray-500"
            >
              <User className="w-5 h-5 text-white" />
            </button>
            
            {/* Profile Menu Dropdown (Only shows when clicked) */}
            {profileDropdown && (
              <div className="absolute right-0 mt-2 w-40 bg-gray-900 text-white rounded-lg shadow-md py-2 border border-gray-700 z-50">
                <Link 
                  to="/profile" 
                  className="block px-4 py-2 hover:bg-gray-800 transition-colors"
                  onClick={() => setProfileDropdown(false)}
                >
                  My Profile
                </Link>
                <div className="border-t border-gray-700 my-1"></div>
                <button 
                  onClick={handleLogout}
                  className="w-full text-left block px-4 py-2 hover:bg-gray-800 transition-colors text-red-400 hover:text-red-300"
                >
                  Logout
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </nav>
  );
};

export default Navbar;