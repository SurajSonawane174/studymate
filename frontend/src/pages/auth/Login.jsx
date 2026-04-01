import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { LogIn, Loader2 } from "lucide-react";

const Login = () => {
  const navigate = useNavigate();
  const location = useLocation(); // <--- 1. Catch the sticky note from ProtectedRoute
  
  // 2. Determine the destination. Default to "/profile" if they navigated here directly.
  const destination = location.state?.from?.pathname || "/profile";

  const [formData, setFormData] = useState({ mis: "", password: "" });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch("http://localhost:8080/api/user/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include", // CRITICAL for Passport.js sessions
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || data.error || "Failed to login.");
      }

      // Save the MIS to localStorage so other components (like Profile/Navbar) know who is logged in
      localStorage.setItem("mis", data.user.mis);
      sessionStorage.setItem("user", JSON.stringify(data.user));
      
      // 3. Redirect them to their intended destination!
      // (Keeping window.location.href to force a page reload so your Navbar updates properly)
      window.location.href = destination; 

    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-950 flex items-center justify-center px-4 pt-16">
      <div className="max-w-md w-full bg-gray-900 rounded-xl shadow-xl p-8 border border-gray-800">
        <div className="flex justify-center mb-6">
          <div className="bg-gray-800 p-3 rounded-full border border-gray-700">
            <LogIn className="w-6 h-6 text-white" />
          </div>
        </div>
        <h2 className="text-2xl font-bold text-center text-white mb-2">Welcome Back</h2>
        <p className="text-center text-gray-400 mb-6 text-sm">Sign in with your MIS</p>

        {error && (
          <div className="mb-4 p-3 bg-red-900/50 border border-red-500 rounded-lg text-red-200 text-sm text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">MIS Number</label>
            <input
              type="text"
              name="mis"
              required
              className="w-full px-4 py-2 bg-gray-950 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
              placeholder="e.g. 612303174"
              value={formData.mis}
              onChange={handleChange}
              disabled={isLoading}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">Password</label>
            <input
              type="password"
              name="password"
              required
              className="w-full px-4 py-2 bg-gray-950 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
              placeholder="••••••••"
              value={formData.password}
              onChange={handleChange}
              disabled={isLoading}
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full flex items-center justify-center bg-white text-black font-semibold py-2.5 px-4 rounded-lg hover:bg-gray-200 transition-colors mt-2 disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {isLoading ? <Loader2 className="w-5 h-5 animate-spin text-black" /> : "Sign In"}
          </button>
        </form>

        <p className="mt-8 text-center text-gray-400 text-sm">
          Don't have an account?{" "}
          <Link to="/register" className="text-white hover:underline font-medium">Sign up</Link>
        </p>
      </div>
    </div>
  );
};

export default Login;