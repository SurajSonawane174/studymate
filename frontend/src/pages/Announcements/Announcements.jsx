import React, { useState, useEffect } from "react";
import { Search, Bell, AlertCircle, Info, FileText, Trash2, Edit2, Plus, UploadCloud, XCircle, Loader2, Calendar } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { TextHoverEffect } from "../../components/Texthover"; 

const BACKEND_URL = "http://localhost:8080";

export default function Announcements() {
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Filters
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editState, setEditState] = useState(null);
  const [formLoading, setFormLoading] = useState(false);
  
  // ==========================================
  // AUTHENTICATION LOGIC
  // TODO: Replace this with your actual useAuth() context!
  // ==========================================
const sessionData = sessionStorage.getItem("user");
  const currentUser = sessionData ? JSON.parse(sessionData) : null;
  
  const isAdmin = currentUser?.role === "admin";


  const initialFormState = { title: "", content: "", category: "General", priority: "Medium" };
  const [formData, setFormData] = useState(initialFormState);
  const [attachmentFile, setAttachmentFile] = useState(null);

  // Fetch Announcements (Auto-cleanup happens on backend during this call)
  useEffect(() => {
    const fetchAnnouncements = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (search) params.append('search', search);
        if (activeCategory !== 'All') params.append('category', activeCategory);

        const response = await fetch(`${BACKEND_URL}/api/announcements?${params.toString()}`);
        if (!response.ok) throw new Error("Failed to fetch announcements");
        
        const data = await response.json();
        setAnnouncements(data);
        setError(null);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    const timeoutId = setTimeout(() => fetchAnnouncements(), 400);
    return () => clearTimeout(timeoutId);
  }, [search, activeCategory]);

  // --- FORM HANDLERS ---
  const openModal = (notice = null) => {
    if (notice) {
      setEditState(notice);
      setFormData({
        title: notice.title,
        content: notice.content,
        category: notice.category,
        priority: notice.priority
      });
    } else {
      setEditState(null);
      setFormData(initialFormState);
    }
    setAttachmentFile(null);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditState(null);
    setFormData(initialFormState);
  };

  const handleInputChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setFormLoading(true);

    try {
      const submitData = new FormData();
      
      // Explicitly append to avoid potential undefined issues
      submitData.append('title', formData.title);
      submitData.append('content', formData.content);
      submitData.append('category', formData.category);
      submitData.append('priority', formData.priority);
      
      // Must match 'attachment' used in backend upload.single('attachment')
      if (attachmentFile) {
        submitData.append('attachment', attachmentFile);
      }

      const url = editState 
        ? `${BACKEND_URL}/api/announcements/${editState._id}` 
        : `${BACKEND_URL}/api/announcements/new`;
      
      const method = editState ? "PUT" : "POST";

      const response = await fetch(url, { 
        method, 
        credentials: "include", 
        body: submitData 
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to save announcement");
      }
      
      if (editState) {
        setAnnouncements(prev => prev.map(a => a._id === result._id ? result : a));
      } else {
        setAnnouncements(prev => [result, ...prev]);
      }
      closeModal();
    } catch (err) {
      console.error("Submission Error:", err);
      alert(err.message);
    } finally {
      setFormLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this notice?")) return;
    try {
      const response = await fetch(`${BACKEND_URL}/api/announcements/${id}`, { 
        method: 'DELETE', 
        credentials: 'include' 
      });
      if (!response.ok) throw new Error("Failed to delete");
      setAnnouncements(prev => prev.filter(a => a._id !== id));
    } catch (err) {
      alert(err.message);
    }
  };

  const getPriorityStyles = (priority) => {
    switch(priority) {
      case 'High': return 'border-red-500/50 bg-red-500/10 text-red-400';
      case 'Medium': return 'border-yellow-500/50 bg-yellow-500/10 text-yellow-400';
      default: return 'border-blue-500/50 bg-blue-500/10 text-blue-400';
    }
  };

  return (
    <div className="min-h-screen bg-black text-white pt-24 pb-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      
      {/* HEADER */}
      <TextHoverEffect text="Notices" />
      <div className="text-center mb-16 relative z-20">
        <h2 className="text-4xl md:text-5xl lg:text-6xl font-semibold max-w-4xl mx-auto mt-2 py-2 bg-clip-text text-transparent bg-gradient-to-b from-neutral-400 via-white to-white">
          Important Updates & Announcements
        </h2>
      </div>

      {/* ACTION BAR */}
      <div className="flex flex-col md:flex-row gap-4 mb-12 justify-between items-center bg-gray-900/50 p-4 rounded-2xl border border-gray-800 mt-10">
        <div className="relative w-full md:w-1/3">
          <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-500 w-5 h-5" />
          <input type="text" placeholder="Search notices..." value={search} onChange={(e) => setSearch(e.target.value)} className="w-full pl-12 pr-4 py-3 bg-gray-950 border border-gray-800 rounded-xl text-white focus:outline-none focus:border-blue-500 transition-all" />
        </div>

        <div className="flex bg-gray-950 rounded-xl p-1 border border-gray-800 w-full md:w-auto overflow-x-auto">
          {['All', 'General', 'Exam', 'Placement', 'Event', 'Other'].map(cat => (
            <button key={cat} onClick={() => setActiveCategory(cat)} className={`flex-1 md:flex-none px-5 py-2 rounded-lg text-sm font-bold transition-all ${activeCategory === cat ? 'bg-blue-600 text-white shadow-lg' : 'text-gray-400 hover:text-white hover:bg-gray-800'}`}>
              {cat}
            </button>
          ))}
        </div>

        {/* ONLY ADMINS SEE THIS */}
        {currentUser?.role === "admin" && (
          <button onClick={() => openModal()} className="w-full md:w-auto px-6 py-3 bg-white text-black hover:bg-gray-200 rounded-xl font-bold flex items-center justify-center gap-2 transition-all shadow-[0_0_15px_rgba(255,255,255,0.2)]">
            <Plus className="w-5 h-5" /> New Notice
          </button>
        )}
      </div>

      {/* GRID DISPLAY */}
      {loading ? (
        <div className="flex justify-center py-20"><Loader2 className="w-10 h-10 animate-spin text-blue-500" /></div>
      ) : error ? (
        <div className="text-center py-20 text-red-400 bg-red-900/10 rounded-2xl border border-red-500/20"><XCircle className="w-12 h-12 mx-auto mb-4" /><p>{error}</p></div>
      ) : announcements.length === 0 ? (
        <div className="text-center py-20 bg-gray-900/30 rounded-2xl border border-gray-800"><Bell className="w-16 h-16 text-gray-700 mx-auto mb-4" /><h3 className="text-xl font-bold text-white">No Notices Found</h3></div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {announcements.map((notice) => {
            // Check for Admin Role specifically
            const canManage = currentUser?.role === "admin";
            const priorityStyle = getPriorityStyles(notice.priority);
            
            return (
              <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} key={notice._id} className={`bg-gray-900/50 border rounded-2xl p-6 flex flex-col relative group transition-all duration-300 hover:shadow-lg ${notice.priority === 'High' ? 'border-red-500/30 shadow-[0_0_20px_rgba(239,68,68,0.05)]' : 'border-gray-800 hover:border-blue-500/50'}`}>
                
                {/* MANAGEMENT BUTTONS (Admin Only) */}
                {canManage && (
                  <div className="absolute top-4 right-4 z-10 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => openModal(notice)} className="p-1.5 bg-blue-600/90 hover:bg-blue-600 text-white rounded-md transition-colors shadow-lg"><Edit2 className="w-4 h-4" /></button>
                    <button onClick={() => handleDelete(notice._id)} className="p-1.5 bg-red-600/90 hover:bg-red-600 text-white rounded-md transition-colors shadow-lg"><Trash2 className="w-4 h-4" /></button>
                  </div>
                )}

                <div className="flex items-center gap-2 mb-4">
                  <span className={`px-2.5 py-1 text-[10px] font-bold uppercase rounded-md border ${priorityStyle} flex items-center gap-1`}>
                    {notice.priority === 'High' && <AlertCircle className="w-3 h-3" />}
                    {notice.priority}
                  </span>
                  <span className="px-2.5 py-1 text-[10px] font-bold uppercase rounded-md bg-gray-800 text-gray-300 border border-gray-700">
                    {notice.category}
                  </span>
                </div>

                <h3 className="text-xl font-bold text-white mb-2 leading-tight group-hover:text-blue-400 transition-colors">{notice.title}</h3>
                <p className="text-gray-400 text-sm mb-6 whitespace-pre-wrap flex-1 leading-relaxed">{notice.content}</p>

                <div className="pt-4 border-t border-gray-800/50 mt-auto flex items-center justify-between">
                  <div className="flex items-center gap-2 text-[11px] text-gray-500 font-medium">
                    <Calendar className="w-3.5 h-3.5" />
                    {new Date(notice.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                  </div>
                  
                  {notice.attachmentUrl && (
                    <a href={notice.attachmentUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 text-[11px] font-bold text-blue-400 hover:text-white bg-blue-500/10 hover:bg-blue-600 px-3 py-1.5 rounded-lg transition-all border border-blue-500/20">
                      <FileText className="w-3.5 h-3.5" /> Attachment
                    </a>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* --- ADD/EDIT MODAL --- */}
      <AnimatePresence>
        {isModalOpen && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-sm p-4">
            <motion.div initial={{ scale: 0.95, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95, y: 20 }} className="bg-gray-950 border border-gray-800 rounded-3xl w-full max-w-2xl flex flex-col shadow-2xl overflow-hidden">
              
              <div className="flex justify-between items-center px-8 py-6 border-b border-gray-800 bg-gray-900">
                <div>
                  <h2 className="text-2xl font-bold text-white">{editState ? "Edit Notice" : "Create New Notice"}</h2>
                  <p className="text-gray-400 text-xs mt-1">Broadcast important information to the platform.</p>
                </div>
                <button onClick={closeModal} className="text-gray-400 hover:text-red-400 transition-colors bg-gray-800 p-2 rounded-full"><XCircle className="w-6 h-6" /></button>
              </div>

              <div className="p-8 overflow-y-auto max-h-[70vh] custom-scrollbar">
                <form id="notice-form" onSubmit={handleFormSubmit} className="space-y-6">
                  
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Notice Title *</label>
                    <input required type="text" name="title" value={formData.title} onChange={handleInputChange} className="w-full px-4 py-3 bg-gray-900 border border-gray-800 rounded-xl focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none text-white transition-all" placeholder="e.g. End Semester Exam Schedule" />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Category *</label>
                      <select name="category" value={formData.category} onChange={handleInputChange} className="w-full px-4 py-3 bg-gray-900 border border-gray-800 rounded-xl focus:border-blue-500 outline-none text-white appearance-none cursor-pointer">
                        <option>General</option><option>Exam</option><option>Placement</option><option>Event</option><option>Other</option>
                      </select>
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Priority *</label>
                      <select name="priority" value={formData.priority} onChange={handleInputChange} className="w-full px-4 py-3 bg-gray-900 border border-gray-800 rounded-xl focus:border-blue-500 outline-none text-white appearance-none cursor-pointer">
                        <option>Low</option><option>Medium</option><option className="text-red-400 font-bold">High</option>
                      </select>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Notice Content *</label>
                    <textarea required rows="5" name="content" value={formData.content} onChange={handleInputChange} className="w-full px-4 py-3 bg-gray-900 border border-gray-800 rounded-xl focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none text-white resize-none transition-all" placeholder="Type the detailed announcement here..." />
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Attachment (Optional)</label>
                    <div className="border-2 border-dashed border-gray-800 rounded-xl p-8 bg-gray-900 flex flex-col justify-center items-center relative hover:border-blue-500 hover:bg-blue-500/5 transition-all group">
                      <input type="file" onChange={(e) => setAttachmentFile(e.target.files[0])} accept=".pdf,image/*" className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" />
                      <UploadCloud className="w-10 h-10 text-gray-600 group-hover:text-blue-500 mb-3 transition-colors" />
                      <p className="text-sm font-medium text-white">{attachmentFile ? attachmentFile.name : "Click or drag to upload PDF/Image"}</p>
                    </div>
                  </div>

                </form>
              </div>

              <div className="px-8 py-6 border-t border-gray-800 bg-gray-900 flex justify-end gap-4 rounded-b-3xl">
                <button type="button" onClick={closeModal} className="px-6 py-2.5 font-bold text-gray-400 hover:text-white transition-colors">Cancel</button>
                <button form="notice-form" type="submit" disabled={formLoading} className="px-8 py-2.5 bg-white text-black hover:bg-gray-200 rounded-xl font-bold flex items-center gap-2 transition-all shadow-[0_0_15px_rgba(255,255,255,0.2)] disabled:opacity-50">
                  {formLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Bell className="w-5 h-5" />}
                  {editState ? "Update Announcement" : "Post Announcement"}
                </button>
              </div>

            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}