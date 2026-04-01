import { useState, useEffect } from "react";
import {
    User, Mail, Phone, MapPin, Edit2, Shield, Bell, Key,
    Github, Linkedin, Instagram, BookOpen, GraduationCap, Loader2
} from "lucide-react";
import { Link } from "react-router-dom";

const Profile = () => {
    const [userData, setUserData] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchProfile = async () => {
            // Assuming you saved the user's MIS in localStorage during login
            // e.g., localStorage.setItem("mis", "112003001");
            const userMis = localStorage.getItem("mis");

            if (!userMis) {
                setError("User not logged in or MIS ID missing.");
                setIsLoading(false);
                return;
            }

            try {
                // Adjust the base URL to match your Express server configuration
                const response = await fetch(`http://localhost:8080/api/user/${userMis}`, {
                    method: "GET",
                    headers: {
                        "Content-Type": "application/json",
                        // "Authorization": `Bearer ${localStorage.getItem('token')}` // Uncomment if using JWTs
                    }
                });

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.message || "Failed to fetch profile data.");
                }

                setUserData(data);
            } catch (err) {
                console.error("Profile fetch error:", err);
                setError(err.message);
            } finally {
                setIsLoading(false);
            }
        };

        fetchProfile();
    }, []);

    if (isLoading) {
        return (
            <div className="min-h-screen bg-gray-950 flex items-center justify-center text-white">
                <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen bg-gray-950 flex flex-col items-center justify-center text-white pt-24">
                <div className="bg-red-900/50 border border-red-500 text-red-200 p-6 rounded-xl max-w-md text-center">
                    <Shield className="w-12 h-12 mx-auto mb-4 text-red-400" />
                    <h2 className="text-xl font-bold mb-2">Authentication Error</h2>
                    <p>{error}</p>
                </div>
            </div>
        );
    }

    if (!userData) return null;

    return (
        <div className="min-h-screen bg-gray-950 pt-24 pb-12 px-4 sm:px-6 lg:px-8 text-white">
            <div className="max-w-5xl mx-auto">
                <h1 className="text-3xl font-bold mb-8">My Account</h1>

                <div className="flex flex-col md:flex-row gap-6">
                    {/* Left Sidebar - User Card */}
                    <div className="w-full md:w-1/3">
                        <div className="bg-gray-900 rounded-xl shadow-xl border border-gray-800 p-6 flex flex-col items-center text-center relative overflow-hidden">
                            {/* Role Badge */}
                            <div className="absolute top-0 right-0 bg-blue-600 text-xs font-bold px-3 py-1 rounded-bl-lg uppercase tracking-wider">
                                {userData.role}
                            </div>

                            <div className="relative mt-4">
                                <div className="w-24 h-24 bg-gray-800 rounded-full flex items-center justify-center border-4 border-gray-950 mb-4 overflow-hidden">
                                    {userData.profilePic && userData.profilePic !== 'default_avatar_url.png' ? (
                                        <img src={userData.profilePic} alt={userData.name} className="w-full h-full object-cover" />
                                    ) : (
                                        <User className="w-12 h-12 text-gray-400" />
                                    )}
                                </div>
                                {/* To this: */}
                                <Link to="/profile/edit" className="absolute bottom-4 right-0 bg-blue-600 p-1.5 rounded-full hover:bg-blue-500 transition-colors">
                                    <Edit2 className="w-4 h-4 text-white" />
                                </Link>
                            </div>
                            <h2 className="text-xl font-bold capitalize">{userData.name}</h2>
                            <p className="text-gray-400 text-sm mb-4">
                                {userData.course} • Sem {userData.currentSemester}
                            </p>

                            <div className="w-full border-t border-gray-800 pt-4 mt-2 space-y-3">
                                <div className="flex items-center text-gray-300 text-sm">
                                    <Mail className="w-4 h-4 mr-3 text-gray-500" />
                                    {userData.email}
                                </div>
                                <div className="flex items-center text-gray-300 text-sm">
                                    <Phone className="w-4 h-4 mr-3 text-gray-500" />
                                    +91 {userData.phone}
                                </div>
                                {/* Social Links */}
                                <div className="flex justify-center space-x-4 pt-4 mt-4 border-t border-gray-800">
                                    {userData.socialLinks?.github && (
                                        <a href={userData.socialLinks.github} target="_blank" rel="noreferrer" className="text-gray-500 hover:text-white transition-colors">
                                            <Github className="w-5 h-5" />
                                        </a>
                                    )}
                                    {userData.socialLinks?.linkedin && (
                                        <a href={userData.socialLinks.linkedin} target="_blank" rel="noreferrer" className="text-gray-500 hover:text-blue-400 transition-colors">
                                            <Linkedin className="w-5 h-5" />
                                        </a>
                                    )}
                                    {userData.socialLinks?.instagram && (
                                        <a href={userData.socialLinks.instagram} target="_blank" rel="noreferrer" className="text-gray-500 hover:text-pink-500 transition-colors">
                                            <Instagram className="w-5 h-5" />
                                        </a>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Right Content - Settings & Info */}
                    <div className="w-full md:w-2/3 space-y-6">
                        {/* Academic Information Section */}
                        <div className="bg-gray-900 rounded-xl shadow-xl border border-gray-800 p-6">
                            <div className="flex justify-between items-center mb-6">
                                <h3 className="text-lg font-semibold flex items-center">
                                    <GraduationCap className="w-5 h-5 mr-2 text-blue-500" />
                                    Academic Information
                                </h3>
                                <Link to="/profile/edit" className="text-sm text-blue-400 hover:text-blue-300 font-medium">Edit</Link>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs text-gray-500 mb-1">MIS Number</label>
                                    <div className="bg-gray-950 px-4 py-2 rounded-lg border border-gray-800 text-sm tracking-widest">{userData.mis}</div>
                                </div>
                                <div>
                                    <label className="block text-xs text-gray-500 mb-1">Branch</label>
                                    <div className="bg-gray-950 px-4 py-2 rounded-lg border border-gray-800 text-sm uppercase">{userData.branch}</div>
                                </div>
                                <div>
                                    <label className="block text-xs text-gray-500 mb-1">Course</label>
                                    <div className="bg-gray-950 px-4 py-2 rounded-lg border border-gray-800 text-sm">{userData.course}</div>
                                </div>
                                <div>
                                    <label className="block text-xs text-gray-500 mb-1">Reputation Score</label>
                                    <div className="bg-gray-950 px-4 py-2 rounded-lg border border-gray-800 text-sm font-bold text-green-400">
                                        {userData.reputation} Points
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Account Settings Section */}
                        <div className="bg-gray-900 rounded-xl shadow-xl border border-gray-800 p-6">
                            <h3 className="text-lg font-semibold flex items-center mb-4">
                                <Shield className="w-5 h-5 mr-2 text-blue-500" />
                                Account Settings
                            </h3>
                            <div className="space-y-4">
                                <div className="flex items-center justify-between p-4 bg-gray-950 rounded-lg border border-gray-800">
                                    <div className="flex items-center">
                                        <Key className="w-5 h-5 text-gray-400 mr-3" />
                                        <div>
                                            <p className="text-sm font-medium">Password</p>
                                            <p className="text-xs text-gray-500">Manage your password</p>
                                        </div>
                                    </div>
                                    {/* Note: This should trigger a modal or redirect to the POST /:mis/change-password endpoint */}
                                    <button className="text-sm bg-gray-800 hover:bg-gray-700 px-3 py-1.5 rounded-md transition-colors">
                                        Change
                                    </button>
                                </div>
                                <div className="flex items-center justify-between p-4 bg-gray-950 rounded-lg border border-gray-800">
                                    <div className="flex items-center">
                                        <BookOpen className="w-5 h-5 text-gray-400 mr-3" />
                                        <div>
                                            <p className="text-sm font-medium">Bookmarked Materials</p>
                                            <p className="text-xs text-gray-500">{userData.bookmarkedMaterials?.length || 0} items saved</p>
                                        </div>
                                    </div>
                                    <button className="text-sm bg-gray-800 hover:bg-gray-700 px-3 py-1.5 rounded-md transition-colors">
                                        View
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>

                </div>
            </div>
        </div>
    );
};

export default Profile;