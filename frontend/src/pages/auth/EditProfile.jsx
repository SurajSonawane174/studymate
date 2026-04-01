import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Loader2, User, GraduationCap, Link as LinkIcon, Save, ArrowLeft } from "lucide-react";

const EditProfile = () => {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);

  // Form state matches your Mongoose schema
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    course: "",
    branch: "",
    currentSemester: "",
    socialLinks: {
      github: "",
      linkedin: "",
      instagram: "",
    }
  });

  const userMis = localStorage.getItem("mis");

  // 1. Fetch current user data when the component mounts
  useEffect(() => {
    const fetchProfile = async () => {
      if (!userMis) {
        setError("User not logged in.");
        setIsLoading(false);
        return;
      }

      try {
        const response = await fetch(`http://localhost:8080/api/user/${userMis}`, {
          method: "GET",
          headers: { "Content-Type": "application/json" },
          credentials: "include"
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to fetch profile data.");
        }

        // Populate the form with existing data
        setFormData({
          name: data.name || "",
          phone: data.phone || "",
          course: data.course || "",
          branch: data.branch || "",
          currentSemester: data.currentSemester || "",
          socialLinks: {
            github: data.socialLinks?.github || "",
            linkedin: data.socialLinks?.linkedin || "",
            instagram: data.socialLinks?.instagram || "",
          }
        });
      } catch (err) {
        setError(err.message);
      } finally {
        setIsLoading(false);
      }
    };

    fetchProfile();
  }, [userMis]);

  // Handle standard input changes
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError(null);
    setSuccessMsg(null);
  };

  // Handle nested social links changes
  const handleSocialChange = (e) => {
    setFormData({
      ...formData,
      socialLinks: {
        ...formData.socialLinks,
        [e.target.name]: e.target.value
      }
    });
  };

  // 2. Submit updated data to the backend
  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    setError(null);
    setSuccessMsg(null);

    try {
      const response = await fetch(`http://localhost:8080/api/user/${userMis}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || data.error || "Failed to update profile.");
      }

      setSuccessMsg("Profile updated successfully!");
      
      // Redirect back to profile after a short delay so they see the success message
      setTimeout(() => {
        navigate("/profile");
      }, 1500);

    } catch (err) {
      setError(err.message);
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center text-white">
        <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-950 pt-24 pb-12 px-4 sm:px-6 lg:px-8 text-white">
      <div className="max-w-3xl mx-auto">
        
        <div className="flex items-center mb-8">
          <Link to="/profile" className="text-gray-400 hover:text-white transition-colors mr-4">
            <ArrowLeft className="w-6 h-6" />
          </Link>
          <h1 className="text-3xl font-bold">Edit Profile</h1>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-900/50 border border-red-500 rounded-lg text-red-200">
            {error}
          </div>
        )}

        {successMsg && (
          <div className="mb-6 p-4 bg-green-900/50 border border-green-500 rounded-lg text-green-200">
            {successMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-8">
          
          {/* Section 1: Personal Info */}
          <div className="bg-gray-900 rounded-xl shadow-xl border border-gray-800 p-6">
            <h3 className="text-lg font-semibold flex items-center mb-6 border-b border-gray-800 pb-3">
              <User className="w-5 h-5 mr-2 text-blue-500" />
              Personal Information
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">Full Name</label>
                <input type="text" name="name" value={formData.name} onChange={handleChange} className="w-full px-4 py-2 bg-gray-950 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">Phone Number</label>
                <input type="tel" name="phone" value={formData.phone} onChange={handleChange} className="w-full px-4 py-2 bg-gray-950 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-500 mb-1">MIS Number (Cannot be changed)</label>
                <input type="text" value={userMis} disabled className="w-full px-4 py-2 bg-gray-950 border border-gray-800 rounded-lg text-gray-500 cursor-not-allowed" />
              </div>
            </div>
          </div>

          {/* Section 2: Academic Info */}
          <div className="bg-gray-900 rounded-xl shadow-xl border border-gray-800 p-6">
            <h3 className="text-lg font-semibold flex items-center mb-6 border-b border-gray-800 pb-3">
              <GraduationCap className="w-5 h-5 mr-2 text-blue-500" />
              Academic Details
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">Course</label>
                <select name="course" value={formData.course} onChange={handleChange} className="w-full px-4 py-2 bg-gray-950 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500">
                  <option value="B.Tech">B.Tech</option>
                  <option value="M.Tech">M.Tech</option>
                  <option value="Ph.D">Ph.D</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">Branch</label>
                <input type="text" name="branch" value={formData.branch} onChange={handleChange} className="w-full px-4 py-2 bg-gray-950 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">Current Semester</label>
                <input type="number" min="1" max="8" name="currentSemester" value={formData.currentSemester} onChange={handleChange} className="w-full px-4 py-2 bg-gray-950 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
            </div>
          </div>

          {/* Section 3: Social Links */}
          <div className="bg-gray-900 rounded-xl shadow-xl border border-gray-800 p-6">
            <h3 className="text-lg font-semibold flex items-center mb-6 border-b border-gray-800 pb-3">
              <LinkIcon className="w-5 h-5 mr-2 text-blue-500" />
              Social Links
            </h3>
            <div className="grid grid-cols-1 gap-5">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">GitHub URL</label>
                <input type="url" name="github" value={formData.socialLinks.github} onChange={handleSocialChange} className="w-full px-4 py-2 bg-gray-950 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="https://github.com/yourusername" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">LinkedIn URL</label>
                <input type="url" name="linkedin" value={formData.socialLinks.linkedin} onChange={handleSocialChange} className="w-full px-4 py-2 bg-gray-950 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="https://linkedin.com/in/yourusername" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">Instagram URL</label>
                <input type="url" name="instagram" value={formData.socialLinks.instagram} onChange={handleSocialChange} className="w-full px-4 py-2 bg-gray-950 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="https://instagram.com/yourusername" />
              </div>
            </div>
          </div>

          <div className="flex justify-end pt-4">
            <Link to="/profile" className="px-6 py-2.5 rounded-lg text-gray-300 hover:text-white transition-colors mr-4">
              Cancel
            </Link>
            <button type="submit" disabled={isSaving} className="flex items-center justify-center bg-blue-600 text-white font-semibold py-2.5 px-8 rounded-lg hover:bg-blue-500 transition-colors disabled:opacity-70 disabled:cursor-not-allowed">
              {isSaving ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : <Save className="w-5 h-5 mr-2" />}
              Save Changes
            </button>
          </div>

        </form>
      </div>
    </div>
  );
};

export default EditProfile;