import { useState, useEffect } from "react";
import {
    User, Mail, Phone, Edit2, Shield, Key,
    Github, Linkedin, Instagram, BookOpen, GraduationCap, Loader2, XCircle, ArrowRight
} from "lucide-react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";

const BACKEND_URL = "http://localhost:8080";

const Profile = () => {
    const [userData, setUserData] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);

    // Password Modal States
    const [isPwdModalOpen, setIsPwdModalOpen] = useState(false);
    const [pwdData, setPwdData] = useState({ oldPassword: "", newPassword: "", confirmPassword: "" });
    const [pwdLoading, setPwdLoading] = useState(false);
    const [pwdMessage, setPwdMessage] = useState({ type: "", text: "" });

    useEffect(() => {
        const fetchProfile = async () => {
            const userMis = localStorage.getItem("mis");
            if (!userMis) {
                setError("User not logged in or MIS ID missing.");
                setIsLoading(false);
                return;
            }

            try {
                const response = await fetch(`${BACKEND_URL}/api/user/${userMis}`);
                const data = await response.json();
                if (!response.ok) throw new Error(data.message || "Failed to fetch profile data.");
                setUserData(data);
            } catch (err) {
                setError(err.message);
            } finally {
                setIsLoading(false);
            }
        };
        fetchProfile();
    }, []);

    const handlePasswordChange = async (e) => {
        e.preventDefault();
        setPwdMessage({ type: "", text: "" });

        if (pwdData.newPassword !== pwdData.confirmPassword) {
            return setPwdMessage({ type: "error", text: "New passwords do not match." });
        }

        setPwdLoading(true);
        try {
            // Assuming you have this route in your backend!
            const response = await fetch(`${BACKEND_URL}/api/user/change-password`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                credentials: "include",
                body: JSON.stringify({ 
                    mis: userData.mis, 
                    oldPassword: pwdData.oldPassword, 
                    newPassword: pwdData.newPassword 
                })
            });

            const data = await response.json();
            if (!response.ok) throw new Error(data.message || "Failed to change password.");

            setPwdMessage({ type: "success", text: "Password changed successfully!" });
            setTimeout(() => {
                setIsPwdModalOpen(false);
                setPwdData({ oldPassword: "", newPassword: "", confirmPassword: "" });
                setPwdMessage({ type: "", text: "" });
            }, 2000);
        } catch (err) {
            setPwdMessage({ type: "error", text: err.message });
        } finally {
            setPwdLoading(false);
        }
    };

    if (isLoading) return <div className="min-h-screen bg-black flex justify-center py-32"><Loader2 className="animate-spin text-blue-500 w-10 h-10" /></div>;
    if (error) return <div className="min-h-screen bg-black text-red-500 flex justify-center py-32 font-bold">{error}</div>;
    if (!userData) return null;

    return (
        <div className="min-h-screen bg-black pt-24 pb-12 px-4 sm:px-6 lg:px-8 text-white">
            <div className="max-w-5xl mx-auto">
                <h1 className="text-3xl font-bold mb-8">My Account</h1>

                <div className="flex flex-col md:flex-row gap-6">
                    {/* LEFT SIDEBAR - User Card */}
                    <div className="w-full md:w-1/3">
                        <div className="bg-zinc-900 rounded-xl shadow-xl border border-zinc-800 p-6 flex flex-col items-center text-center relative overflow-hidden">
                            <div className="absolute top-0 right-0 bg-blue-600 text-xs font-bold px-3 py-1 rounded-bl-lg uppercase tracking-wider">
                                {userData.role}
                            </div>

                            <div className="relative mt-4">
                                <div className="w-24 h-24 bg-zinc-800 rounded-full flex items-center justify-center border-4 border-black mb-4 overflow-hidden">
                                    {userData.profilePic && userData.profilePic !== 'default_avatar_url.png' ? (
                                        <img src={userData.profilePic} alt={userData.name} className="w-full h-full object-cover" />
                                    ) : (
                                        <User className="w-12 h-12 text-zinc-400" />
                                    )}
                                </div>
                                <Link to="/profile/edit" className="absolute bottom-4 right-0 bg-blue-600 p-1.5 rounded-full hover:bg-blue-500 transition-colors">
                                    <Edit2 className="w-4 h-4 text-white" />
                                </Link>
                            </div>
                            <h2 className="text-xl font-bold capitalize">{userData.name}</h2>
                            <p className="text-zinc-400 text-sm mb-4">{userData.course} • Sem {userData.currentSemester}</p>

                            <div className="w-full border-t border-zinc-800 pt-4 mt-2 space-y-3">
                                <div className="flex items-center text-zinc-300 text-sm"><Mail className="w-4 h-4 mr-3 text-zinc-500" />{userData.email}</div>
                                <div className="flex items-center text-zinc-300 text-sm"><Phone className="w-4 h-4 mr-3 text-zinc-500" />+91 {userData.phone}</div>
                                <div className="flex justify-center space-x-4 pt-4 mt-4 border-t border-zinc-800">
                                    {userData.socialLinks?.github && <a href={userData.socialLinks.github} target="_blank" rel="noreferrer" className="text-zinc-500 hover:text-white transition-colors"><Github className="w-5 h-5" /></a>}
                                    {userData.socialLinks?.linkedin && <a href={userData.socialLinks.linkedin} target="_blank" rel="noreferrer" className="text-zinc-500 hover:text-blue-400 transition-colors"><Linkedin className="w-5 h-5" /></a>}
                                    {userData.socialLinks?.instagram && <a href={userData.socialLinks.instagram} target="_blank" rel="noreferrer" className="text-zinc-500 hover:text-pink-500 transition-colors"><Instagram className="w-5 h-5" /></a>}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* RIGHT CONTENT */}
                    <div className="w-full md:w-2/3 space-y-6">
                        
                        {/* NEW: LINK TO ACADEMIC PROFILE */}
                        <Link to="/academic-profile" className="block bg-gradient-to-r from-orange-600 to-orange-500 rounded-xl p-6 border border-orange-400/30 hover:scale-[1.01] transition-transform shadow-lg shadow-orange-500/10 group">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-4">
                                    <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm"><BookOpen className="text-white" /></div>
                                    <div>
                                        <h3 className="text-xl font-bold text-white">Academic Radar & Moodle</h3>
                                        <p className="text-orange-100 text-sm">View your live assignments, courses, and grades.</p>
                                    </div>
                                </div>
                                <ArrowRight className="text-white group-hover:translate-x-2 transition-transform" />
                            </div>
                        </Link>

                        {/* Academic Info */}
                        <div className="bg-zinc-900 rounded-xl border border-zinc-800 p-6">
                            <div className="flex justify-between items-center mb-6">
                                <h3 className="text-lg font-semibold flex items-center"><GraduationCap className="w-5 h-5 mr-2 text-blue-500" />Academic Information</h3>
                                <Link to="/profile/edit" className="text-sm text-blue-400 hover:text-blue-300">Edit</Link>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div><label className="block text-xs text-zinc-500 mb-1">MIS Number</label><div className="bg-black px-4 py-2 rounded-lg border border-zinc-800 text-sm">{userData.mis}</div></div>
                                <div><label className="block text-xs text-zinc-500 mb-1">Branch</label><div className="bg-black px-4 py-2 rounded-lg border border-zinc-800 text-sm uppercase">{userData.branch}</div></div>
                                <div><label className="block text-xs text-zinc-500 mb-1">Reputation Score</label><div className="bg-black px-4 py-2 rounded-lg border border-zinc-800 text-sm font-bold text-green-400">{userData.reputation} Points</div></div>
                            </div>
                        </div>

                        {/* Settings */}
                        <div className="bg-zinc-900 rounded-xl border border-zinc-800 p-6">
                            <h3 className="text-lg font-semibold flex items-center mb-4"><Shield className="w-5 h-5 mr-2 text-blue-500" />Account Settings</h3>
                            <div className="space-y-4">
                                <div className="flex items-center justify-between p-4 bg-black rounded-lg border border-zinc-800">
                                    <div className="flex items-center">
                                        <Key className="w-5 h-5 text-zinc-400 mr-3" />
                                        <div><p className="text-sm font-medium">Password</p><p className="text-xs text-zinc-500">Manage your password</p></div>
                                    </div>
                                    <button onClick={() => setIsPwdModalOpen(true)} className="text-sm bg-zinc-800 hover:bg-zinc-700 px-4 py-2 rounded-md transition-colors">Change</button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* PASSWORD CHANGE MODAL */}
            <AnimatePresence>
                {isPwdModalOpen && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
                        <motion.div initial={{ scale: 0.95 }} animate={{ scale: 1 }} exit={{ scale: 0.95 }} className="bg-zinc-950 border border-zinc-800 rounded-2xl w-full max-w-sm p-6 shadow-2xl">
                            <div className="flex justify-between items-center mb-6">
                                <h3 className="text-xl font-bold">Change Password</h3>
                                <button onClick={() => setIsPwdModalOpen(false)} className="text-zinc-500 hover:text-red-400"><XCircle size={24} /></button>
                            </div>

                            {pwdMessage.text && (
                                <div className={`p-3 rounded-lg mb-4 text-sm font-bold ${pwdMessage.type === 'error' ? 'bg-red-500/10 text-red-400 border border-red-500/20' : 'bg-green-500/10 text-green-400 border border-green-500/20'}`}>
                                    {pwdMessage.text}
                                </div>
                            )}

                            <form onSubmit={handlePasswordChange} className="space-y-4">
                                <div><label className="text-xs text-zinc-500">Old Password</label><input required type="password" value={pwdData.oldPassword} onChange={e => setPwdData({...pwdData, oldPassword: e.target.value})} className="w-full bg-black border border-zinc-800 rounded-lg px-4 py-2.5 outline-none focus:border-blue-500 mt-1" /></div>
                                <div><label className="text-xs text-zinc-500">New Password</label><input required type="password" value={pwdData.newPassword} onChange={e => setPwdData({...pwdData, newPassword: e.target.value})} className="w-full bg-black border border-zinc-800 rounded-lg px-4 py-2.5 outline-none focus:border-blue-500 mt-1" /></div>
                                <div><label className="text-xs text-zinc-500">Confirm New Password</label><input required type="password" value={pwdData.confirmPassword} onChange={e => setPwdData({...pwdData, confirmPassword: e.target.value})} className="w-full bg-black border border-zinc-800 rounded-lg px-4 py-2.5 outline-none focus:border-blue-500 mt-1" /></div>
                                <button type="submit" disabled={pwdLoading} className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-3 rounded-lg mt-4 disabled:opacity-50">
                                    {pwdLoading ? <Loader2 className="animate-spin mx-auto" /> : "Update Password"}
                                </button>
                            </form>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default Profile;