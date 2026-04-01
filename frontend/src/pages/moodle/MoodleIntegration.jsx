import React, { useState, useEffect } from "react";
import { BookOpen, Calendar as CalendarIcon, Loader2, CheckCircle, ExternalLink, AlertCircle, Lock } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const BACKEND_URL = "http://localhost:8080";

export default function MoodleIntegration() {
  // We assume you have your useAuth hook to get the logged-in student
  // const { user } = useAuth(); 
  
  const [isConnected, setIsConnected] = useState(false); // Track if they have a token
  const [deadlines, setDeadlines] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [credentials, setCredentials] = useState({ username: "", password: "" });
  const [connectLoading, setConnectLoading] = useState(false);

  // 1. Fetch Deadlines on Load (if connected)
  useEffect(() => {
    // In a real app, you'd check `user.moodleToken` from your context.
    // For now, we will just try to fetch and see if it works.
    fetchDeadlines();
  }, []);

  const fetchDeadlines = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${BACKEND_URL}/api/moodle/deadlines`, {
        credentials: "include" // Important to send the session cookie!
      });
      
      if (response.status === 400 || response.status === 401) {
        setIsConnected(false);
        return;
      }

      if (!response.ok) throw new Error("Failed to fetch deadlines");

      const data = await response.json();
      setDeadlines(data);
      setIsConnected(true);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // 2. Handle Connecting Account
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
      fetchDeadlines(); // Fetch the data immediately!
    } catch (err) {
      setError(err.message);
    } finally {
      setConnectLoading(false);
    }
  };

  return (
    <div className="bg-zinc-900/50 border border-zinc-800 rounded-3xl p-6 relative overflow-hidden">
      
      {/* HEADER */}
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-orange-500/10 flex items-center justify-center text-orange-500">
            <BookOpen size={20} />
          </div>
          <div>
            <h3 className="text-xl font-bold text-white">Academic Radar</h3>
            <p className="text-xs text-zinc-400">Synced directly from COEP Moodle</p>
          </div>
        </div>

        {!isConnected ? (
          <button onClick={() => setIsModalOpen(true)} className="px-4 py-2 bg-orange-600 hover:bg-orange-500 text-white text-sm font-bold rounded-lg transition-colors shadow-lg shadow-orange-500/20">
            Connect Moodle
          </button>
        ) : (
          <div className="flex items-center gap-1.5 px-3 py-1 bg-green-500/10 border border-green-500/20 text-green-400 text-xs font-bold rounded-full">
            <CheckCircle size={14} /> Synced
          </div>
        )}
      </div>

      {/* CONTENT AREA */}
      {!isConnected ? (
        <div className="text-center py-10 bg-zinc-950/50 rounded-2xl border border-zinc-800/50">
          <Lock className="w-12 h-12 text-zinc-600 mx-auto mb-3" />
          <h4 className="text-white font-bold mb-1">Unlock Your Deadlines</h4>
          <p className="text-sm text-zinc-400 max-w-xs mx-auto mb-4">Connect your Moodle account to automatically track your upcoming assignments and quizzes.</p>
          <button onClick={() => setIsModalOpen(true)} className="text-orange-400 text-sm font-bold hover:text-orange-300">Securely Connect →</button>
        </div>
      ) : loading ? (
        <div className="flex justify-center py-10"><Loader2 className="animate-spin text-orange-500 w-8 h-8" /></div>
      ) : deadlines.length === 0 ? (
        <div className="text-center py-10 bg-zinc-950/50 rounded-2xl border border-zinc-800/50">
          <CalendarIcon className="w-10 h-10 text-green-500 mx-auto mb-3" />
          <h4 className="text-white font-bold mb-1">You're all caught up!</h4>
          <p className="text-sm text-zinc-400">No upcoming deadlines found on Moodle.</p>
        </div>
      ) : (
        <div className="space-y-3 max-h-[300px] overflow-y-auto custom-scrollbar pr-2">
          {deadlines.map((task) => {
            // Calculate days remaining
            const daysLeft = Math.ceil((new Date(task.deadline) - new Date()) / (1000 * 60 * 60 * 24));
            const isUrgent = daysLeft <= 2;

            return (
              <a href={task.url} target="_blank" rel="noreferrer" key={task.id} className="block bg-black border border-zinc-800 hover:border-orange-500/50 rounded-xl p-4 transition-all group">
                <div className="flex justify-between items-start mb-2">
                  <h4 className="text-white font-bold text-sm leading-tight group-hover:text-orange-400 transition-colors pr-4">{task.name}</h4>
                  <ExternalLink className="w-4 h-4 text-zinc-600 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
                <div className="flex items-center justify-between mt-3">
                  <span className="text-xs font-medium text-zinc-500 truncate max-w-[60%]">{task.courseName}</span>
                  <span className={`text-xs font-bold px-2.5 py-1 rounded-md ${isUrgent ? 'bg-red-500/10 text-red-400 border border-red-500/20' : 'bg-zinc-800 text-zinc-300'}`}>
                    {daysLeft === 0 ? "Due Today!" : daysLeft < 0 ? "Overdue" : `${daysLeft} days left`}
                  </span>
                </div>
              </a>
            );
          })}
        </div>
      )}

      {/* --- CONNECT MODAL --- */}
      <AnimatePresence>
        {isModalOpen && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-sm p-4">
            <motion.div initial={{ scale: 0.95, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95, y: 20 }} className="bg-zinc-950 border border-zinc-800 rounded-3xl w-full max-w-sm flex flex-col shadow-2xl p-6">
              
              <div className="text-center mb-6">
                <div className="w-12 h-12 bg-orange-500/10 rounded-2xl flex items-center justify-center text-orange-500 mx-auto mb-3"><Lock size={24} /></div>
                <h2 className="text-xl font-bold text-white">Connect Moodle</h2>
                <p className="text-xs text-zinc-400 mt-2">Your credentials are never saved. We securely exchange them directly with COEP for a read-only access token.</p>
              </div>

              {error && (
                <div className="mb-4 p-3 bg-red-500/10 border border-red-500/20 rounded-xl flex items-start gap-2 text-red-400 text-sm">
                  <AlertCircle size={16} className="shrink-0 mt-0.5" />
                  <p>{error}</p>
                </div>
              )}

              <form onSubmit={handleConnect} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-zinc-500 uppercase ml-1">MIS Number</label>
                  <input required type="text" value={credentials.username} onChange={e => setCredentials({...credentials, username: e.target.value})} className="w-full px-4 py-3 bg-black border border-zinc-800 rounded-xl focus:border-orange-500 outline-none text-white transition-all" />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-zinc-500 uppercase ml-1">Password</label>
                  <input required type="password" value={credentials.password} onChange={e => setCredentials({...credentials, password: e.target.value})} className="w-full px-4 py-3 bg-black border border-zinc-800 rounded-xl focus:border-orange-500 outline-none text-white transition-all" />
                </div>

                <div className="pt-2 flex gap-3">
                  <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 py-3 text-zinc-400 hover:text-white font-bold transition-colors">Cancel</button>
                  <button type="submit" disabled={connectLoading} className="flex-1 py-3 bg-orange-600 hover:bg-orange-500 text-white rounded-xl font-bold flex justify-center items-center transition-all disabled:opacity-50">
                    {connectLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Secure Sync"}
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