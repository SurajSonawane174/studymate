import React, { useState, useEffect } from "react";
import { 
    BookOpen, Calendar as CalendarIcon, Loader2, CheckCircle, 
    ExternalLink, AlertCircle, Lock, GraduationCap, ChevronRight, Clock, Award, BarChart3
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { TextHoverEffect } from "../../components/Texthover"; 

const BACKEND_URL = "http://localhost:8080";

export default function AcademicProfile() {
    const [isConnected, setIsConnected] = useState(false);
    const [activeTab, setActiveTab] = useState("deadlines");
    const [loading, setLoading] = useState(true);
    const [tabLoading, setTabLoading] = useState(false);
    
    // Moodle Data States
    const [deadlines, setDeadlines] = useState([]);
    const [courses, setCourses] = useState([]);
    const [grades, setGrades] = useState([]);
    
    // Tracking what we've already fetched so we don't spam the API
    const [loadedTabs, setLoadedTabs] = useState({ deadlines: false, courses: false, grades: false });
    
    // Auth Modal States
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [credentials, setCredentials] = useState({ username: "", password: "" });
    const [connectLoading, setConnectLoading] = useState(false);
    const [error, setError] = useState(null);

    // Initial Check
    useEffect(() => {
        checkMoodleConnection();
    }, []);

    // Lazy Load Tabs: Fetch data only when they click the tab!
    useEffect(() => {
        if (isConnected) {
            if (activeTab === 'courses' && !loadedTabs.courses) fetchCourses();
            if (activeTab === 'grades' && !loadedTabs.grades) fetchGrades();
        }
    }, [activeTab, isConnected]);

    const checkMoodleConnection = async () => {
        setLoading(true);
        try {
            const response = await fetch(`${BACKEND_URL}/api/moodle/deadlines`, { credentials: "include" });
            if (response.status === 400 || response.status === 401) {
                setIsConnected(false);
                return;
            }
            if (!response.ok) throw new Error("Failed to sync");

            const data = await response.json();
            setDeadlines(data);
            setIsConnected(true);
            setLoadedTabs(prev => ({ ...prev, deadlines: true }));
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const fetchCourses = async () => {
        setTabLoading(true);
        try {
            const response = await fetch(`${BACKEND_URL}/api/moodle/courses`, { credentials: "include" });
            if (response.ok) {
                const data = await response.json();
                setCourses(data);
                setLoadedTabs(prev => ({ ...prev, courses: true }));
            }
        } catch (err) {
            console.error(err);
        } finally {
            setTabLoading(false);
        }
    };

    const fetchGrades = async () => {
        setTabLoading(true);
        try {
            // We actually need the courses first so we can match the courseId to the course Name!
            if (courses.length === 0) await fetchCourses(); 

            const response = await fetch(`${BACKEND_URL}/api/moodle/grades`, { credentials: "include" });
            if (response.ok) {
                const data = await response.json();
                setGrades(data);
                setLoadedTabs(prev => ({ ...prev, grades: true }));
            }
        } catch (err) {
            console.error(err);
        } finally {
            setTabLoading(false);
        }
    };

    const handleConnect = async (e) => {
        e.preventDefault();
        setConnectLoading(true);
        setError(null);

        try {
            const response = await fetch(`${BACKEND_URL}/api/moodle/connect`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                credentials: "include",
                body: JSON.stringify(credentials)
            });

            const data = await response.json();
            if (!response.ok) throw new Error(data.message || "Connection failed");

            setIsConnected(true);
            setIsModalOpen(false);
            checkMoodleConnection(); 
        } catch (err) {
            setError(err.message);
        } finally {
            setConnectLoading(false);
        }
    };

    // --- SUB-COMPONENTS FOR TABS ---

    const renderDeadlines = () => {
        if (deadlines.length === 0) return (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center py-16 bg-zinc-900/30 rounded-3xl border border-zinc-800/50 max-w-3xl mx-auto">
                <CalendarIcon className="w-14 h-14 text-emerald-500 mx-auto mb-4 opacity-50" />
                <h3 className="text-xl font-bold text-white mb-2">You're all caught up!</h3>
                <p className="text-sm text-zinc-500">No upcoming assignments or quizzes found on Moodle.</p>
            </motion.div>
        );

        return (
            <div className="space-y-3 max-w-4xl mx-auto">
                {deadlines.map((task, index) => {
                    const daysLeft = Math.ceil((new Date(task.deadline) - new Date()) / (1000 * 60 * 60 * 24));
                    const isOverdue = daysLeft < 0;
                    const isUrgent = daysLeft >= 0 && daysLeft <= 2;
                    const accentColor = isOverdue ? 'red' : isUrgent ? 'amber' : 'emerald';

                    return (
                        <motion.a href={task.url} target="_blank" rel="noreferrer" key={task.id} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: index * 0.05 }} className={`flex items-center bg-zinc-900/40 border border-zinc-800 hover:border-${accentColor}-500/50 rounded-2xl p-2 sm:p-3 transition-all group overflow-hidden relative`}>
                            <div className={`flex-shrink-0 w-16 h-16 sm:w-20 sm:h-20 rounded-xl flex flex-col items-center justify-center relative overflow-hidden bg-${accentColor}-500/10`}>
                                <div className={`absolute top-0 w-full h-1 bg-${accentColor}-500`}></div>
                                <span className={`text-xl sm:text-2xl font-black text-${accentColor}-500`}>{isOverdue ? "!" : daysLeft === 0 ? "0" : daysLeft}</span>
                                <span className={`text-[9px] sm:text-[10px] font-bold uppercase tracking-wider mt-0.5 text-${accentColor}-500/80`}>{isOverdue ? "Overdue" : daysLeft === 0 ? "Today" : daysLeft === 1 ? "Day" : "Days"}</span>
                            </div>
                            <div className="flex-grow px-4 sm:px-5 flex flex-col justify-center min-w-0">
                                <h4 className={`text-base sm:text-lg font-bold text-white leading-tight group-hover:text-${accentColor}-400 transition-colors truncate`}>{task.name}</h4>
                                <div className="flex items-center gap-1.5 text-xs sm:text-sm text-zinc-400 mt-1"><BookOpen size={14} className="text-zinc-500 shrink-0" /><span className="truncate">{task.courseName}</span></div>
                            </div>
                            <div className="hidden md:flex items-center justify-center px-4">
                                <div className={`w-10 h-10 rounded-full bg-black border border-zinc-800 flex items-center justify-center group-hover:bg-${accentColor}-600 group-hover:border-${accentColor}-500 transition-all`}><ExternalLink className="w-4 h-4 text-zinc-500 group-hover:text-white transition-colors" /></div>
                            </div>
                        </motion.a>
                    );
                })}
            </div>
        );
    };

    const renderCourses = () => {
        if (courses.length === 0) return <div className="text-center text-zinc-500 py-10">No enrolled courses found.</div>;
        
        return (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 max-w-5xl mx-auto">
                {courses.map((course, index) => (
                    <motion.div key={course.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.05 }} className="bg-zinc-900/40 border border-zinc-800 rounded-2xl p-5 hover:border-emerald-500/50 transition-colors group relative overflow-hidden">
                        <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                            <BookOpen size={60} className="text-emerald-500" />
                        </div>
                        <h4 className="text-lg font-bold text-white leading-tight mb-2 pr-8">{course.name}</h4>
                        <div className="inline-block px-3 py-1 bg-zinc-800 text-zinc-400 text-xs font-bold rounded-lg mb-4 uppercase tracking-wider">
                            {course.shortName}
                        </div>
                        
                        {/* Progress Bar (If professor uses Moodle completion tracking) */}
                        {course.progress !== null && course.progress !== undefined && (
                            <div className="mt-auto pt-4 border-t border-zinc-800/50">
                                <div className="flex justify-between text-xs font-bold mb-1.5">
                                    <span className="text-zinc-400">Course Progress</span>
                                    <span className="text-emerald-400">{course.progress}%</span>
                                </div>
                                <div className="w-full bg-black rounded-full h-1.5">
                                    <div className="bg-emerald-500 h-1.5 rounded-full" style={{ width: `${course.progress}%` }}></div>
                                </div>
                            </div>
                        )}
                    </motion.div>
                ))}
            </div>
        );
    };

    const renderGrades = () => {
        if (grades.length === 0) return <div className="text-center text-zinc-500 py-10">No grades posted yet.</div>;

        return (
            <div className="max-w-4xl mx-auto space-y-3">
                {grades.map((gradeItem, index) => {
                    // Match the Moodle courseId to the actual Course Name
                    const matchedCourse = courses.find(c => c.id === gradeItem.courseId);
                    const courseName = matchedCourse ? matchedCourse.name : `Course ID: ${gradeItem.courseId}`;
                    
                    // Skip empty grades
                    if (!gradeItem.grade || gradeItem.grade === "-") return null;

                    return (
                        <motion.div key={index} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: index * 0.05 }} className="flex items-center justify-between bg-zinc-900/40 border border-zinc-800 hover:border-emerald-500/50 rounded-2xl p-4 sm:p-5 transition-all group">
                            <div className="flex items-center gap-4 min-w-0 pr-4">
                                <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center shrink-0">
                                    <Award className="text-emerald-500 w-5 h-5" />
                                </div>
                                <h4 className="text-sm sm:text-base font-bold text-white truncate">{courseName}</h4>
                            </div>
                            <div className="flex-shrink-0 bg-black border border-zinc-800 px-4 py-2 rounded-xl text-emerald-400 font-black text-lg sm:text-xl shadow-inner">
                                {gradeItem.grade}
                            </div>
                        </motion.div>
                    );
                })}
            </div>
        );
    };

    return (
        <div className="min-h-screen bg-black text-white pt-24 pb-12 px-4 sm:px-6 lg:px-8">
            {/* COMPACT HEADER */}
            <TextHoverEffect text="Academics" />
            <div className="text-center mb-10 relative z-20">
                <h2 className="text-3xl md:text-5xl font-black bg-clip-text text-transparent bg-gradient-to-b from-emerald-300 to-emerald-600">
                    Academic Radar
                </h2>
                <p className="text-zinc-400 mt-3 text-sm md:text-base font-medium">Your live Moodle data, beautifully synced.</p>
                {isConnected && (
                    <div className="inline-flex items-center gap-2 px-3 py-1 mt-4 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-bold rounded-full text-xs">
                        <CheckCircle size={14} /> Live Sync Active
                    </div>
                )}
            </div>

            <div className="max-w-6xl mx-auto">
                {loading ? (
                    <div className="flex justify-center py-32"><Loader2 className="animate-spin text-emerald-500 w-10 h-10" /></div>
                ) : !isConnected ? (
                    // NOT CONNECTED STATE
                    <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="text-center py-20 bg-zinc-900/30 rounded-[2.5rem] border border-zinc-800 max-w-2xl mx-auto relative overflow-hidden">
                        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-32 bg-emerald-500/10 blur-[80px]"></div>
                        <div className="w-20 h-20 bg-black border border-zinc-800 rounded-2xl flex items-center justify-center text-emerald-500 mx-auto mb-6 shadow-xl relative z-10"><Lock size={32} /></div>
                        <h2 className="text-2xl font-bold text-white mb-3 relative z-10">Unlock Your Deadlines</h2>
                        <p className="text-sm text-zinc-400 max-w-sm mx-auto mb-8 relative z-10">Connect your COEP Moodle account once. We'll automatically sync your assignments and courses forever.</p>
                        <button onClick={() => setIsModalOpen(true)} className="px-6 py-3 bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-bold rounded-xl transition-all shadow-[0_0_30px_rgba(16,185,129,0.2)] flex items-center gap-2 mx-auto relative z-10">
                            Authenticate Now <ChevronRight size={16} />
                        </button>
                    </motion.div>
                ) : (
                    // CONNECTED STATE - DASHBOARD
                    <div className="max-w-5xl mx-auto">
                        
                        {/* SLEEK NAVIGATION PILLS */}
                        <div className="flex justify-center mb-8">
                            <div className="flex p-1 bg-zinc-900/80 backdrop-blur-md rounded-xl border border-zinc-800 w-full md:w-auto overflow-x-auto custom-scrollbar">
                                {[
                                    { id: 'deadlines', icon: Clock, label: 'Deadlines' },
                                    { id: 'courses', icon: BookOpen, label: 'Enrolled Courses' },
                                    { id: 'grades', icon: BarChart3, label: 'Live Grades' }
                                ].map((tab) => {
                                    const Icon = tab.icon;
                                    const isActive = activeTab === tab.id;
                                    return (
                                        <button key={tab.id} onClick={() => setActiveTab(tab.id)} className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-xs sm:text-sm font-bold transition-all whitespace-nowrap ${isActive ? 'bg-emerald-600 text-white shadow-lg' : 'text-zinc-500 hover:text-white hover:bg-zinc-800'}`}>
                                            <Icon size={16} className={isActive ? 'text-white' : 'text-zinc-500'} /> {tab.label}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        {/* TAB CONTENT WITH SPINNER */}
                        <AnimatePresence mode="wait">
                            <motion.div key={activeTab} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.2 }}>
                                {tabLoading ? (
                                    <div className="flex justify-center py-20"><Loader2 className="animate-spin text-emerald-500 w-8 h-8" /></div>
                                ) : (
                                    <>
                                        {activeTab === 'deadlines' && renderDeadlines()}
                                        {activeTab === 'courses' && renderCourses()}
                                        {activeTab === 'grades' && renderGrades()}
                                    </>
                                )}
                            </motion.div>
                        </AnimatePresence>
                    </div>
                )}
            </div>

            {/* MOODLE CONNECT MODAL */}
            <AnimatePresence>
                {isModalOpen && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-sm p-4">
                        <motion.div initial={{ scale: 0.95 }} animate={{ scale: 1 }} exit={{ scale: 0.95 }} className="bg-zinc-950 border border-zinc-800 rounded-3xl w-full max-w-sm flex flex-col shadow-2xl p-6 sm:p-8">
                            <div className="text-center mb-6">
                                <h2 className="text-2xl font-black text-white mb-2">Secure Link</h2>
                                <p className="text-xs text-zinc-500">We exchange your credentials with COEP for a secure access token. Your password is never saved in our database.</p>
                            </div>

                            {error && (
                                <div className="mb-5 p-3 bg-red-500/10 border border-red-500/20 rounded-xl flex items-start gap-2 text-red-400 text-xs font-medium">
                                    <AlertCircle size={16} className="shrink-0 mt-0.5" /><p>{error}</p>
                                </div>
                            )}

                            <form onSubmit={handleConnect} className="space-y-4">
                                <div className="space-y-1.5">
                                    <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest ml-1">MIS Number</label>
                                    <input required type="text" value={credentials.username} onChange={e => setCredentials({...credentials, username: e.target.value})} className="w-full px-4 py-3 bg-black border border-zinc-800 rounded-xl focus:border-emerald-500 outline-none text-white text-sm transition-all" />
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest ml-1">Password</label>
                                    <input required type="password" value={credentials.password} onChange={e => setCredentials({...credentials, password: e.target.value})} className="w-full px-4 py-3 bg-black border border-zinc-800 rounded-xl focus:border-emerald-500 outline-none text-white text-sm transition-all" />
                                </div>
                                <div className="pt-4 flex gap-3">
                                    <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 py-3 text-xs text-zinc-500 hover:text-white font-bold transition-colors">Cancel</button>
                                    <button type="submit" disabled={connectLoading} className="flex-[2] py-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-bold flex justify-center items-center transition-all disabled:opacity-50 text-sm shadow-lg shadow-emerald-500/20">
                                        {connectLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Authenticate"}
                                    </button>
                                </div>
                            </form>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}