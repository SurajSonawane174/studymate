import React, { useState, useEffect, useRef } from 'react';
import { Bell, Check, CheckCircle2, MessageSquare, Users, AlertCircle, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSocket } from '../../hooks/useSocket';

const BACKEND_URL = "http://localhost:8080";

// Assuming you pass the logged-in user's ID as a prop from your Navbar or AuthContext
export default function NotificationBell({ userId }) {
    const [isOpen, setIsOpen] = useState(false);
    const [notifications, setNotifications] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [loading, setLoading] = useState(true);
    
    const dropdownRef = useRef(null);
    const socket = useSocket(userId);

    // 1. Close dropdown if clicked outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

useEffect(() => {
    if (!userId) {
        console.log("No userId found, fetch aborted."); // Add this log
        return;
    }
    fetchNotifications();
}, [userId]);

const fetchNotifications = async () => {
        setLoading(true); 
        try {
            // Log this to your browser console to see if it's even firing
            console.log("Attempting to fetch notifications..."); 
            
            const res = await fetch(`${BACKEND_URL}/api/notifications/`, { 
                method: 'GET',
                credentials: 'include' 
            });

            if (!res.ok) {
                // If server returns 404 or 500, we stop here
                console.error(`Server Error: ${res.status}`);
                setLoading(false); 
                return;
            }

            const data = await res.json();
            setNotifications(data.notifications || []);
            setUnreadCount(data.unreadCount || 0);
        } catch (err) {
            // If the backend is down or CORS blocks it, this catches the error
            console.error("Network/CORS Error:", err);
        } finally {
            // THIS IS THE MOST IMPORTANT LINE
            // It stops the spinner no matter what happens above
            setLoading(false); 
        }
    };
    // 3. LISTEN FOR LIVE SOCKET EVENTS
    useEffect(() => {
        if (!socket) return;

        const handleNewNotification = (newNotif) => {
            // Play a tiny audio "pop" sound here if you want!
            
            // Add to the top of the list and increase the unread badge
            setNotifications(prev => [newNotif, ...prev]);
            setUnreadCount(prev => prev + 1);
        };

        socket.on('new_notification', handleNewNotification);

        // Cleanup listener when component unmounts
        return () => socket.off('new_notification', handleNewNotification);
    }, [socket]);

    // 4. API Actions
    const markAsRead = async (id) => {
        // Optimistic UI update (feels instantly fast to the user)
        setNotifications(prev => prev.map(n => n._id === id ? { ...n, isRead: true } : n));
        setUnreadCount(prev => Math.max(0, prev - 1));

        // Send to backend silently
        await fetch(`${BACKEND_URL}/api/notifications/${id}/read`, { 
            method: 'PUT', credentials: 'include' 
        });
    };

    const markAllAsRead = async () => {
        setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
        setUnreadCount(0);
        await fetch(`${BACKEND_URL}/api/notifications/read-all`, { 
            method: 'PUT', credentials: 'include' 
        });
    };

    // Helper: Pick icon based on notification type
    const getIcon = (type) => {
        switch(type) {
            case 'TEAM_REQUEST': return <Users className="text-blue-500 w-5 h-5" />;
            case 'FORUM_REPLY': return <MessageSquare className="text-emerald-500 w-5 h-5" />;
            case 'SYSTEM_ALERT': return <AlertCircle className="text-amber-500 w-5 h-5" />;
            default: return <Bell className="text-zinc-400 w-5 h-5" />;
        }
    };

    return (
        <div className="relative" ref={dropdownRef}>
            {/* THE BELL ICON BUTTON */}
            <button 
                onClick={() => setIsOpen(!isOpen)}
                className="relative p-2 text-zinc-400 hover:text-white transition-colors rounded-full hover:bg-zinc-800 focus:outline-none"
            >
                <Bell size={24} />
                {unreadCount > 0 && (
                    <motion.div 
                        initial={{ scale: 0 }} 
                        animate={{ scale: 1 }} 
                        className="absolute top-1 right-1 bg-red-500 text-white text-[10px] font-black w-4 h-4 flex items-center justify-center rounded-full border-2 border-black"
                    >
                        {unreadCount > 9 ? '9+' : unreadCount}
                    </motion.div>
                )}
            </button>

            {/* THE DROPDOWN PANEL */}
            <AnimatePresence>
                {isOpen && (
                    <motion.div 
                        initial={{ opacity: 0, y: 10, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 10, scale: 0.95 }}
                        transition={{ duration: 0.15 }}
                        className="absolute right-0 mt-3 w-80 sm:w-96 bg-zinc-950 border border-zinc-800 rounded-2xl shadow-2xl overflow-hidden z-50"
                    >
                        {/* Header */}
                        <div className="p-4 border-b border-zinc-800 flex justify-between items-center bg-zinc-900/50">
                            <h3 className="text-lg font-bold text-white flex items-center gap-2">
                                Notifications
                                {unreadCount > 0 && <span className="bg-emerald-500/20 text-emerald-400 text-xs px-2 py-0.5 rounded-full">{unreadCount} new</span>}
                            </h3>
                            {unreadCount > 0 && (
                                <button onClick={markAllAsRead} className="text-xs text-zinc-400 hover:text-emerald-400 font-bold flex items-center gap-1 transition-colors">
                                    <CheckCircle2 size={14} /> Mark all read
                                </button>
                            )}
                        </div>

                        {/* List */}
                        <div className="max-h-[400px] overflow-y-auto custom-scrollbar">
                            {loading ? (
                                <div className="flex justify-center items-center py-10"><Loader2 className="animate-spin text-emerald-500" /></div>
                            ) : notifications.length === 0 ? (
                                <div className="text-center py-10 text-zinc-500 text-sm font-medium">
                                    <Bell className="w-8 h-8 mx-auto mb-2 opacity-20" />
                                    You're all caught up!
                                </div>
                            ) : (
                                notifications.map((notif) => (
                                    <div 
                                        key={notif._id} 
                                        onClick={() => !notif.isRead && markAsRead(notif._id)}
                                        className={`p-4 border-b border-zinc-800/50 hover:bg-zinc-900 transition-colors cursor-pointer flex gap-4 ${!notif.isRead ? 'bg-zinc-900/30' : 'opacity-70'}`}
                                    >
                                        <div className="mt-1 shrink-0">{getIcon(notif.type)}</div>
                                        <div className="flex-grow min-w-0">
                                            <h4 className={`text-sm font-bold truncate ${!notif.isRead ? 'text-white' : 'text-zinc-300'}`}>
                                                {notif.title}
                                            </h4>
                                            <p className="text-xs text-zinc-400 mt-1 line-clamp-2 leading-relaxed">
                                                {notif.message}
                                            </p>
                                            <span className="text-[10px] text-zinc-600 font-bold mt-2 block uppercase tracking-wider">
                                                {new Date(notif.createdAt).toLocaleDateString()}
                                            </span>
                                        </div>
                                        {!notif.isRead && (
                                            <div className="shrink-0 flex items-center">
                                                <div className="w-2 h-2 bg-red-500 rounded-full shadow-[0_0_10px_rgba(239,68,68,0.5)]"></div>
                                            </div>
                                        )}
                                    </div>
                                ))
                            )}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}