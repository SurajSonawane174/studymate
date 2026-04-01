import React, { useState, useEffect } from "react";
import { Bell, MessageSquare, FolderOpen, FileText, Loader2, Link as LinkIcon } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const BACKEND_URL = "http://localhost:8080";

export default function MoodleExplorer() {
    const [activeTab, setActiveTab] = useState("materials");
    const [loading, setLoading] = useState(false);
    
    // States
    const [courses, setCourses] = useState([]);
    const [selectedCourse, setSelectedCourse] = useState("");
    const [courseContents, setCourseContents] = useState([]);
    const [notifications, setNotifications] = useState([]);
    const [messages, setMessages] = useState([]);

    // Fetch initial data (Courses for the dropdown)
    useEffect(() => {
        const fetchInitial = async () => {
            try {
                const res = await fetch(`${BACKEND_URL}/api/moodle/courses`, { credentials: "include" });
                if (res.ok) {
                    const data = await res.json();
                    setCourses(data);
                    if (data.length > 0) setSelectedCourse(data[0].id);
                }
            } catch (err) { console.error(err); }
        };
        fetchInitial();
    }, []);

    // Fetch Materials when course changes
    useEffect(() => {
        if (activeTab === "materials" && selectedCourse) {
            fetchContents(selectedCourse);
        }
    }, [selectedCourse, activeTab]);

    // Fetch Notifications/Messages when tabs change
    useEffect(() => {
        if (activeTab === "notifications" && notifications.length === 0) fetchNotifications();
        if (activeTab === "messages" && messages.length === 0) fetchMessages();
    }, [activeTab]);

    const fetchContents = async (courseId) => {
        setLoading(true);
        try {
            const res = await fetch(`${BACKEND_URL}/api/moodle/course-contents?courseId=${courseId}`, { credentials: "include" });
            const data = await res.json();
            setCourseContents(data);
        } catch (err) { console.error(err); } finally { setLoading(false); }
    };

    const fetchNotifications = async () => {
        setLoading(true);
        try {
            const res = await fetch(`${BACKEND_URL}/api/moodle/notifications`, { credentials: "include" });
            const data = await res.json();
            setNotifications(data);
        } catch (err) { console.error(err); } finally { setLoading(false); }
    };

    const fetchMessages = async () => {
        setLoading(true);
        try {
            const res = await fetch(`${BACKEND_URL}/api/moodle/messages`, { credentials: "include" });
            const data = await res.json();
            setMessages(data);
        } catch (err) { console.error(err); } finally { setLoading(false); }
    };

    return (
        <div className="min-h-screen bg-black text-white pt-24 pb-12 px-4 max-w-6xl mx-auto">
            <h1 className="text-4xl font-black text-emerald-500 mb-2">Moodle God Mode 👁️</h1>
            <p className="text-zinc-400 mb-8">Raw data explorer. See exactly what COEP's servers are sending back.</p>

            {/* TAB MENU */}
            <div className="flex gap-2 mb-8 border-b border-zinc-800 pb-4 overflow-x-auto">
                <button onClick={() => setActiveTab("materials")} className={`flex items-center gap-2 px-4 py-2 rounded-lg font-bold ${activeTab === "materials" ? "bg-emerald-600 text-white" : "bg-zinc-900 text-zinc-500 hover:text-white"}`}><FolderOpen size={18}/> Course Files</button>
                <button onClick={() => setActiveTab("notifications")} className={`flex items-center gap-2 px-4 py-2 rounded-lg font-bold ${activeTab === "notifications" ? "bg-emerald-600 text-white" : "bg-zinc-900 text-zinc-500 hover:text-white"}`}><Bell size={18}/> Notifications</button>
                <button onClick={() => setActiveTab("messages")} className={`flex items-center gap-2 px-4 py-2 rounded-lg font-bold ${activeTab === "messages" ? "bg-emerald-600 text-white" : "bg-zinc-900 text-zinc-500 hover:text-white"}`}><MessageSquare size={18}/> Messages</button>
            </div>

            {loading ? (
                <div className="flex justify-center py-20"><Loader2 className="animate-spin text-emerald-500 w-10 h-10" /></div>
            ) : (
                <div className="bg-zinc-900/50 border border-zinc-800 rounded-2xl p-6">
                    
                    {/* MATERIALS TAB */}
                    {activeTab === "materials" && (
                        <div>
                            <select 
                                value={selectedCourse} 
                                onChange={(e) => setSelectedCourse(e.target.value)}
                                className="w-full bg-black border border-zinc-800 rounded-xl p-3 mb-6 outline-none focus:border-emerald-500 font-bold"
                            >
                                {courses.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                            </select>

                            <div className="space-y-6">
                                {courseContents.map((section, idx) => (
                                    <div key={idx} className="bg-black p-4 rounded-xl border border-zinc-800">
                                        <h3 className="font-bold text-emerald-400 mb-3">{section.name || "General"}</h3>
                                        <div className="space-y-2">
                                            {section.modules?.length === 0 && <p className="text-zinc-600 text-sm italic">Empty section</p>}
                                            {section.modules?.map((mod, i) => (
                                                <div key={i} className="flex items-center justify-between bg-zinc-900 p-3 rounded-lg border border-zinc-800 hover:border-emerald-500/30 transition-colors">
                                                    <div className="flex items-center gap-3">
                                                        {mod.modicon ? <img src={mod.modicon} alt="icon" className="w-6 h-6" /> : <FileText size={18} className="text-zinc-500" />}
                                                        <span className="text-sm font-medium">{mod.name}</span>
                                                    </div>
                                                    {mod.url && (
                                                        <a href={mod.url} target="_blank" rel="noreferrer" className="text-emerald-500 hover:text-emerald-400 bg-emerald-500/10 p-2 rounded-lg">
                                                            <LinkIcon size={14} />
                                                        </a>
                                                    )}
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* NOTIFICATIONS TAB */}
                    {activeTab === "notifications" && (
                        <div className="space-y-3">
                            {notifications.length === 0 ? <p className="text-zinc-500">No notifications found.</p> : null}
                            {notifications.map((notif, i) => (
                                <div key={i} className="bg-black p-4 rounded-xl border border-zinc-800 flex flex-col gap-2">
                                    <div className="flex justify-between items-start">
                                        <h4 className="font-bold text-emerald-400">{notif.subject}</h4>
                                        <span className="text-xs text-zinc-500">{new Date(notif.timecreated * 1000).toLocaleDateString()}</span>
                                    </div>
                                    <p className="text-sm text-zinc-300" dangerouslySetInnerHTML={{ __html: notif.fullmessagehtml || notif.fullmessage }}></p>
                                </div>
                            ))}
                        </div>
                    )}

                    {/* MESSAGES TAB */}
                    {activeTab === "messages" && (
                        <div className="space-y-3">
                            {messages.length === 0 ? <p className="text-zinc-500">No recent messages.</p> : null}
                            {messages.map((msg, i) => (
                                <div key={i} className="bg-black p-4 rounded-xl border border-zinc-800 flex gap-4 items-center">
                                    <div className="w-10 h-10 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-500 font-bold shrink-0">
                                        {msg.members[0]?.fullname?.charAt(0) || "U"}
                                    </div>
                                    <div>
                                        <h4 className="font-bold text-white text-sm">{msg.members[0]?.fullname || "Unknown User"}</h4>
                                        <p className="text-xs text-zinc-400 mt-1 line-clamp-1">{msg.messages[0]?.text || "No message content."}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                </div>
            )}
        </div>
    );
}