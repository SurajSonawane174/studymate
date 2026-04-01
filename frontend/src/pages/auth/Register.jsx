import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { UserPlus, Loader2 } from "lucide-react";

const Register = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: "",
    mis: "",
    email: "",
    phone: "",
    course: "B.Tech",
    branch: "",
    password: "",
    confirmPassword: "",
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match!");
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const { confirmPassword, ...dataToSend } = formData;

      const response = await fetch("http://localhost:8080/api/user/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include", // CRITICAL for the auto-login session cookie
        body: JSON.stringify(dataToSend),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || data.message || "Registration failed.");
      }

      // Backend auto-logs the user in, so we save the MIS
      localStorage.setItem("mis", data.user.mis);
      sessionStorage.setItem("user", JSON.stringify(data.user));

      
      // Redirect to profile
      window.location.href = "/profile";

    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-950 flex items-center justify-center px-4 pt-24 pb-12">
      <div className="max-w-2xl w-full bg-gray-900 rounded-xl shadow-xl p-8 border border-gray-800">
        <div className="flex justify-center mb-6">
          <div className="bg-gray-800 p-3 rounded-full border border-gray-700">
            <UserPlus className="w-6 h-6 text-white" />
          </div>
        </div>
        <h2 className="text-2xl font-bold text-center text-white mb-2">Student Registration</h2>
        <p className="text-center text-gray-400 mb-6 text-sm">Create your academic profile</p>

        {error && (
          <div className="mb-6 p-3 bg-red-900/50 border border-red-500 rounded-lg text-red-200 text-sm text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">Full Name</label>
            <input type="text" name="name" required value={formData.name} onChange={handleChange} disabled={isLoading} className="w-full px-4 py-2 bg-gray-950 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="John Doe" />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">MIS Number</label>
            <input type="text" name="mis" required value={formData.mis} onChange={handleChange} disabled={isLoading} className="w-full px-4 py-2 bg-gray-950 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="e.g. 112003001" />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">Email Address</label>
            <input type="email" name="email" required value={formData.email} onChange={handleChange} disabled={isLoading} className="w-full px-4 py-2 bg-gray-950 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="you@college.edu" />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">Phone Number</label>
            <input type="tel" name="phone" required value={formData.phone} onChange={handleChange} disabled={isLoading} className="w-full px-4 py-2 bg-gray-950 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="9876543210" />
          </div>

<div>
            <label className="block text-sm font-medium text-gray-300 mb-1">Course</label>
            <select name="course" value={formData.course} onChange={handleChange} disabled={isLoading} className="w-full px-4 py-2 bg-gray-950 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500">
              <option value="" disabled>Select Course</option>
              <option value="B.Tech">B.Tech</option>
              <option value="M.Tech">M.Tech</option>
              <option value="B.Plan">B.Plan</option>
              <option value="M.Plan">M.Plan</option>
              <option value="Ph.D">Ph.D</option>
              <option value="Other">Other</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">Branch</label>
            <select name="branch" required value={formData.branch} onChange={handleChange} disabled={isLoading} className="w-full px-4 py-2 bg-gray-950 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500">
              <option value="" disabled>Select Branch</option>
              <option value="CSE">CSE (Computer Science)</option>
              <option value="IT">IT (Information Tech)</option>
              <option value="EXTC">EXTC (Electronics & Telecom)</option>
              <option value="EEE">EEE (Electrical)</option>
              <option value="MECH">MECH (Mechanical)</option>
              <option value="CIVIL">CIVIL (Civil)</option>
              <option value="MANU">MANU (Manufacturing)</option>
              <option value="INSTRU">INSTRU (Instrumentation)</option>
              <option value="META">META (Metallurgy)</option>
              <option value="AIML">AIML (AI & ML)</option>
              <option value="OTHER">Other</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">Password</label>
            <input type="password" name="password" required value={formData.password} onChange={handleChange} disabled={isLoading} className="w-full px-4 py-2 bg-gray-950 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="••••••••" />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">Confirm Password</label>
            <input type="password" name="confirmPassword" required value={formData.confirmPassword} onChange={handleChange} disabled={isLoading} className="w-full px-4 py-2 bg-gray-950 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="••••••••" />
          </div>

          <div className="col-span-1 md:col-span-2 mt-4">
            <button type="submit" disabled={isLoading} className="w-full flex items-center justify-center bg-white text-black font-semibold py-2.5 px-4 rounded-lg hover:bg-gray-200 transition-colors disabled:opacity-70 disabled:cursor-not-allowed">
              {isLoading ? <Loader2 className="w-5 h-5 animate-spin text-black" /> : "Sign Up"}
            </button>
          </div>
        </form>

        <p className="mt-8 text-center text-gray-400 text-sm">
          Already have an account? <Link to="/login" className="text-white hover:underline font-medium">Sign in</Link>
        </p>
      </div>
    </div>
  );
};

export default Register;