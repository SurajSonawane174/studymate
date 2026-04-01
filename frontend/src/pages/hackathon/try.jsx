import React, { useState, useEffect } from "react";
import { Search, MapPin, Calendar, ExternalLink, Trophy, Users, XCircle, Loader2, Clock, FileText, Trash2, Edit2, Plus, UploadCloud, Info, Link as LinkIcon, Image as ImageIcon } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const BACKEND_URL = "http://localhost:8080";

// --- UTILITY ---
const cn = (...classes) => classes.filter(Boolean).join(" ");

// ==========================================
// 3D PIN COMPONENTS (Aceternity UI)
// ==========================================
export const PinContainer = ({ children, title, href, className, containerClassName }) => {
  const [isHovered, setIsHovered] = useState(false);
  const onMouseEnter = () => setIsHovered(true);
  const onMouseLeave = () => setIsHovered(false);

  return (
    <div
      className={cn("relative group/pin z-5 cursor-pointer", containerClassName)}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
    >
      <div
        style={{ perspective: "1000px" }}
        className="absolute left-1/2 top-1/2 ml-[0.09375rem] mt-4 -translate-x-1/2 -translate-y-1/2"
      >
        <motion.div
          animate={{
            transform: isHovered
              ? "translate(-50%, -50%) rotateX(40deg) scale(0.8)"
              : "translate(-50%, -50%) rotateX(0deg) scale(1)",
          }}
          transition={{ duration: 0.7 }}
          className="absolute left-1/2 p-4 top-1/2 flex justify-start items-start rounded-2xl shadow-[0_8px_16px_rgb(0_0_0/0.4)] bg-gray-950 border border-white/[0.1] group-hover/pin:border-white/[0.2] transition duration-700 overflow-hidden"
        >
          <div className={cn("relative z-50", className)}>{children}</div>
        </motion.div>
      </div>
      <PinPerspective title={title} href={href} isHovered={isHovered} />
    </div>
  );
};

export const PinPerspective = ({ title, href, isHovered }) => {
  return (
    <motion.div className="pointer-events-none w-96 h-80 flex items-center justify-center opacity-0 group-hover/pin:opacity-100 z-[60] transition duration-500">
      <div className="w-full h-full -mt-7 flex-none inset-0">
        <div className="absolute top-0 inset-x-0 flex justify-center">
          <a href={href} target="_blank" rel="noopener noreferrer" className="relative flex space-x-2 items-center z-10 rounded-full bg-zinc-950 py-0.5 px-4 ring-1 ring-white/10 pointer-events-auto">
            <span className="relative z-20 text-white text-xs font-bold inline-block py-0.5">{title}</span>
            <span className="absolute -bottom-0 left-[1.125rem] h-px w-[calc(100%-2.25rem)] bg-gradient-to-r from-emerald-400/0 via-emerald-400/90 to-emerald-400/0 transition-opacity duration-500 group-hover/btn:opacity-40" />
          </a>
        </div>
        <div style={{ perspective: "1000px", transform: "rotateX(70deg) translateZ(0)" }} className="absolute left-1/2 top-1/2 ml-[0.09375rem] mt-4 -translate-x-1/2 -translate-y-1/2">
          {[0, 2, 4].map((delay) => (
            <motion.div
              key={delay}
              initial={{ opacity: 0, scale: 0, x: "-50%", y: "-50%" }}
              animate={{ opacity: [0, 1, 0.5, 0], scale: 1 }}
              transition={{ duration: 6, repeat: Infinity, delay: delay }}
              className="absolute left-1/2 top-1/2 h-[11.25rem] w-[11.25rem] rounded-[50%] bg-sky-500/[0.08] shadow-[0_8px_16px_rgb(0_0_0/0.4)]"
            />
          ))}
        </div>
        <>
          <motion.div className="absolute right-1/2 bottom-1/2 bg-gradient-to-b from-transparent to-cyan-500 translate-y-[14px] w-px h-20 group-hover/pin:h-40 blur-[2px]" />
          <motion.div className="absolute right-1/2 bottom-1/2 bg-gradient-to-b from-transparent to-cyan-500 translate-y-[14px] w-px h-20 group-hover/pin:h-40" />
          <motion.div className="absolute right-1/2 translate-x-[1.5px] bottom-1/2 bg-cyan-600 translate-y-[14px] w-[4px] h-[4px] rounded-full z-40 blur-[3px]" />
          <motion.div className="absolute right-1/2 translate-x-[0.5px] bottom-1/2 bg-cyan-300 translate-y-[14px] w-[2px] h-[2px] rounded-full z-40" />
        </>
      </div>
    </motion.div>
  );
};


// ==========================================
// MAIN HACKATHONS PAGE
// ==========================================
export default function Hackathons() {
  const [hackathons, setHackathons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  const [search, setSearch] = useState("");
  const [activeMode, setActiveMode] = useState("All");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editState, setEditState] = useState(null); 
  const [formLoading, setFormLoading] = useState(false);
  
  // TODO: Replace with your actual logged in user ID
  const currentUserId = "YOUR_CURRENT_USER_ID_HERE"; 

  const initialFormState = {
    title: "", organization: "", description: "", date: "", registrationDeadline: "", 
    mode: "Online", location: "", registrationLink: "", tags: ""
  };
  const [formData, setFormData] = useState(initialFormState);
  const [bannerFile, setBannerFile] = useState(null);
  const [brochureFile, setBrochureFile] = useState(null);

  const formatDateForInput = (isoString) => {
    if (!isoString) return "";
    return new Date(isoString).toISOString().split('T')[0];
  };

  useEffect(() => {
    const fetchHackathons = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (search) params.append('search', search);
        if (activeMode !== 'All') params.append('mode', activeMode);

        const response = await fetch(`${BACKEND_URL}/api/hackathons?${params.toString()}`);
        if (!response.ok) throw new Error("Failed to fetch hackathons");
        
        const data = await response.json();
        setHackathons(data);
        setError(null);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    const timeoutId = setTimeout(() => fetchHackathons(), 400);
    return () => clearTimeout(timeoutId);
  }, [search, activeMode]);

  const openModal = (hackathon = null) => {
    if (hackathon) {
      setEditState(hackathon);
      setFormData({
        title: hackathon.title, organization: hackathon.organization, description: hackathon.description,
        date: formatDateForInput(hackathon.date), registrationDeadline: formatDateForInput(hackathon.registrationDeadline),
        mode: hackathon.mode, location: hackathon.location || "", registrationLink: hackathon.registrationLink,
        tags: hackathon.tags ? hackathon.tags.join(", ") : ""
      });
    } else {
      setEditState(null);
      setFormData(initialFormState);
    }
    setBannerFile(null); setBrochureFile(null); setIsModalOpen(true);
  };

  const closeModal = () => { setIsModalOpen(false); setEditState(null); setFormData(initialFormState); };

  const handleInputChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setFormLoading(true);
    try {
      const submitData = new FormData();
      Object.keys(formData).forEach(key => submitData.append(key, formData[key]));
      if (bannerFile) submitData.append('banner', bannerFile);
      if (brochureFile) submitData.append('brochure', brochureFile);

      const url = editState ? `${BACKEND_URL}/api/hackathons/${editState._id}` : `${BACKEND_URL}/api/hackathons`;
      const method = editState ? "PUT" : "POST";
      const response = await fetch(url, { method, credentials: "include", body: submitData });

      if (!response.ok) throw new Error((await response.json()).message || "Failed to save");
      const savedHackathon = await response.json();

      if (editState) setHackathons(prev => prev.map(h => h._id === savedHackathon._id ? savedHackathon : h));
      else setHackathons(prev => [savedHackathon, ...prev].sort((a, b) => new Date(a.date) - new Date(b.date)));

      closeModal();
    } catch (err) { alert(err.message); } finally { setFormLoading(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this hackathon?")) return;
    try {
      const response = await fetch(`${BACKEND_URL}/api/hackathons/${id}`, { method: 'DELETE', credentials: 'include' });
      if (!response.ok) throw new Error("Failed to delete");
      setHackathons(prev => prev.filter(h => h._id !== id));
    } catch (err) { alert(err.message); }
  };

  return (
    <div className="min-h-screen bg-black text-white pt-24 pb-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto overflow-hidden">
      
      {/* HEADER */}
      <div className="text-center mb-16 relative z-20">
        <h2 className="text-4xl md:text-5xl lg:text-6xl font-semibold max-w-7xl mx-auto text-center mt-2 relative z-20 py-2 bg-clip-text text-transparent bg-gradient-to-b from-neutral-800 via-white to-white">
          Build Bold Ideas at warp speed<br /> with Code & Data
        </h2>
      </div>

      {/* ACTION BAR */}
      <div className="flex flex-col md:flex-row gap-4 mb-20 justify-between items-center bg-gray-900/50 p-4 rounded-2xl border border-gray-800 relative z-20">
        <div className="relative w-full md:w-1/3">
          <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-500 w-5 h-5" />
          <input type="text" placeholder="Search events..." value={search} onChange={(e) => setSearch(e.target.value)} className="w-full pl-12 pr-4 py-3 bg-gray-950 border border-gray-800 rounded-xl text-white focus:outline-none focus:border-cyan-500 transition-all" />
        </div>

        <div className="flex bg-gray-950 rounded-xl p-1 border border-gray-800 w-full md:w-auto overflow-x-auto">
          {['All', 'Online', 'Offline', 'Hybrid'].map(mode => (
            <button key={mode} onClick={() => setActiveMode(mode)} className={`flex-1 md:flex-none px-6 py-2 rounded-lg text-sm font-bold transition-all ${activeMode === mode ? 'bg-cyan-600 text-white shadow-lg' : 'text-gray-400 hover:text-white hover:bg-gray-800'}`}>
              {mode}
            </button>
          ))}
        </div>

        <button onClick={() => openModal()} className="w-full md:w-auto px-6 py-3 bg-white text-black hover:bg-gray-200 rounded-xl font-bold flex items-center justify-center gap-2 transition-all shadow-[0_0_15px_rgba(255,255,255,0.2)]">
          <Plus className="w-5 h-5" /> Post Hackathon
        </button>
      </div>

      {/* 3D PIN GRID DISPLAY */}
      {loading ? (
        <div className="flex justify-center items-center py-20"><Loader2 className="w-10 h-10 animate-spin text-cyan-500" /></div>
      ) : error ? (
        <div className="text-center py-20 text-red-400 bg-red-900/10 rounded-2xl border border-red-500/20"><XCircle className="w-12 h-12 mx-auto mb-4" /><p>{error}</p></div>
      ) : hackathons.length === 0 ? (
        <div className="text-center py-20 bg-gray-900/30 rounded-2xl border border-gray-800"><Trophy className="w-16 h-16 text-gray-700 mx-auto mb-4" /><h3 className="text-xl font-bold text-white">No Hackathons Found</h3></div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-14 py-10 w-full place-items-center">
          {hackathons.map((hackathon) => {
            const isOwner = hackathon.postedBy?._id === currentUserId || hackathon.postedBy === currentUserId; 
            const isClosed = new Date(hackathon.registrationDeadline) < new Date();

            return (
              <div key={hackathon._id} className="relative w-full flex justify-center h-[28rem]">
                {/* Edit/Delete Buttons float above the Pin to prevent 3D rotation issues */}
                {isOwner && (
                  <div className="absolute top-0 right-4 z-[100] flex gap-2">
                    <button onClick={() => openModal(hackathon)} className="p-2 bg-blue-500 hover:bg-blue-400 text-white rounded-lg shadow-lg" title="Edit"><Edit2 className="w-4 h-4" /></button>
                    <button onClick={() => handleDelete(hackathon._id)} className="p-2 bg-red-500 hover:bg-red-400 text-white rounded-lg shadow-lg" title="Delete"><Trash2 className="w-4 h-4" /></button>
                  </div>
                )}

                <PinContainer title={isClosed ? "Registrations Closed" : "Register Now"} href={hackathon.registrationLink}>
                  <div className="flex basis-full flex-col p-4 tracking-tight text-slate-100/50 sm:basis-1/2 w-[20rem] h-[22rem]">
                    <div className="flex justify-between items-start mb-2">
                      <span className="text-xs font-bold text-cyan-400 uppercase tracking-wider">{hackathon.organization}</span>
                      <span className="text-xs font-bold bg-white/10 px-2 py-1 rounded border border-white/5">{hackathon.mode}</span>
                    </div>
                    
                    <h3 className="max-w-xs !pb-2 !m-0 font-bold text-xl text-slate-100 line-clamp-2">
                      {hackathon.title}
                    </h3>
                    
                    <div className="text-sm !m-0 !p-0 font-normal">
                      <span className="text-slate-400 line-clamp-2">{hackathon.description}</span>
                    </div>

                    <div className="flex flex-1 w-full rounded-lg mt-4 overflow-hidden relative border border-white/10 group">
                      <img src={hackathon.bannerUrl} alt={hackathon.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent flex flex-col justify-end p-3">
                        <div className="flex items-center gap-2 text-xs text-white mb-1">
                          <Calendar className="w-3 h-3 text-cyan-400" /> {new Date(hackathon.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                        </div>
                        <div className="flex items-center gap-2 text-xs text-white">
                          <MapPin className="w-3 h-3 text-cyan-400" /> {hackathon.location}
                        </div>
                      </div>
                    </div>
                  </div>
                </PinContainer>
              </div>
            );
          })}
        </div>
      )}

      {/* --- ADD/EDIT MODAL (Unchanged, remains robust) --- */}
      <AnimatePresence>
        {isModalOpen && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 sm:p-6">
            <motion.div initial={{ scale: 0.95, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95, y: 20 }} className="bg-gray-950 border border-gray-800 rounded-3xl w-full max-w-4xl flex flex-col shadow-2xl max-h-[90vh]">
              
              <div className="flex justify-between items-center px-8 py-6 border-b border-gray-800 bg-gray-900 shrink-0 rounded-t-3xl">
                <div>
                  <h2 className="text-2xl font-bold text-white">{editState ? "Edit Hackathon" : "Host a New Hackathon"}</h2>
                  <p className="text-gray-400 text-sm mt-1">Fill in the details below to publish your event.</p>
                </div>
                <button onClick={closeModal} className="p-2 text-gray-400 hover:text-red-400 hover:bg-red-500/10 rounded-full transition-colors"><XCircle className="w-7 h-7" /></button>
              </div>

              <div className="overflow-y-auto p-8 custom-scrollbar">
                <form id="hackathon-form" onSubmit={handleFormSubmit} className="space-y-10">
                  {/* Basic Info */}
                  <div className="bg-gray-900/50 p-6 rounded-2xl border border-gray-800/60">
                    <div className="flex items-center gap-2 mb-6 border-b border-gray-800 pb-3 text-cyan-400"><Info className="w-5 h-5" /> <h3 className="text-lg font-bold text-white">1. Basic Information</h3></div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2 md:col-span-2"><label className="text-sm font-semibold text-gray-300">Hackathon Title *</label><input required type="text" name="title" value={formData.title} onChange={handleInputChange} className="w-full px-4 py-3 bg-gray-950 border border-gray-800 rounded-xl focus:border-cyan-500 outline-none text-lg font-medium" /></div>
                      <div className="space-y-2 md:col-span-2"><label className="text-sm font-semibold text-gray-300">Organization Name *</label><input required type="text" name="organization" value={formData.organization} onChange={handleInputChange} className="w-full px-4 py-3 bg-gray-950 border border-gray-800 rounded-xl focus:border-cyan-500 outline-none" /></div>
                      <div className="space-y-2 md:col-span-2"><label className="text-sm font-semibold text-gray-300">Description *</label><textarea required rows="4" name="description" value={formData.description} onChange={handleInputChange} className="w-full px-4 py-3 bg-gray-950 border border-gray-800 rounded-xl focus:border-cyan-500 outline-none resize-none" /></div>
                    </div>
                  </div>

                  {/* Dates & Logistics */}
                  <div className="bg-gray-900/50 p-6 rounded-2xl border border-gray-800/60">
                    <div className="flex items-center gap-2 mb-6 border-b border-gray-800 pb-3 text-cyan-400"><Calendar className="w-5 h-5" /> <h3 className="text-lg font-bold text-white">2. Logistics & Dates</h3></div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2"><label className="text-sm font-semibold text-gray-300">Event Date *</label><input required type="date" name="date" value={formData.date} onChange={handleInputChange} className="w-full px-4 py-3 bg-gray-950 border border-gray-800 rounded-xl focus:border-cyan-500 outline-none" /></div>
                      <div className="space-y-2"><label className="text-sm font-semibold text-gray-300">Registration Deadline *</label><input required type="date" name="registrationDeadline" value={formData.registrationDeadline} onChange={handleInputChange} className="w-full px-4 py-3 bg-gray-950 border border-gray-800 rounded-xl focus:border-cyan-500 outline-none" /></div>
                      <div className="space-y-2"><label className="text-sm font-semibold text-gray-300">Event Mode *</label><select name="mode" value={formData.mode} onChange={handleInputChange} className="w-full px-4 py-3 bg-gray-950 border border-gray-800 rounded-xl focus:border-cyan-500 outline-none cursor-pointer"><option>Online</option><option>Offline</option><option>Hybrid</option></select></div>
                      <div className="space-y-2"><label className="text-sm font-semibold text-gray-300">Location *</label><input required type="text" name="location" value={formData.location} onChange={handleInputChange} className="w-full px-4 py-3 bg-gray-950 border border-gray-800 rounded-xl focus:border-cyan-500 outline-none" /></div>
                    </div>
                  </div>

                  {/* Links & Media */}
                  <div className="bg-gray-900/50 p-6 rounded-2xl border border-gray-800/60">
                    <div className="flex items-center gap-2 mb-6 border-b border-gray-800 pb-3 text-cyan-400"><LinkIcon className="w-5 h-5" /> <h3 className="text-lg font-bold text-white">3. Links & Media</h3></div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2"><label className="text-sm font-semibold text-gray-300">Registration URL *</label><input required type="url" name="registrationLink" value={formData.registrationLink} onChange={handleInputChange} className="w-full px-4 py-3 bg-gray-950 border border-gray-800 rounded-xl focus:border-cyan-500 outline-none" /></div>
                      <div className="space-y-2"><label className="text-sm font-semibold text-gray-300">Tags (Comma Separated)</label><input type="text" name="tags" value={formData.tags} onChange={handleInputChange} className="w-full px-4 py-3 bg-gray-950 border border-gray-800 rounded-xl focus:border-cyan-500 outline-none" /></div>
                      <div className="space-y-2 md:col-span-2 mt-2"><label className="text-sm font-semibold text-gray-300">Event Banner Image {editState && <span className="text-gray-500 font-normal">(Leave blank to keep current)</span>}</label>
                        <div className="border-2 border-dashed border-gray-700 rounded-xl p-8 bg-gray-950 flex flex-col justify-center items-center relative hover:border-cyan-500 hover:bg-cyan-500/5 transition-all group">
                          <input type="file" onChange={(e) => setBannerFile(e.target.files[0])} accept="image/*" className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" required={!editState} />
                          <ImageIcon className="w-10 h-10 text-gray-600 group-hover:text-cyan-400 mb-3 transition-colors" />
                          <p className="text-base font-medium text-white">{bannerFile ? bannerFile.name : "Click to upload banner image"}</p>
                        </div>
                      </div>
                      <div className="space-y-2 md:col-span-2"><label className="text-sm font-semibold text-gray-300">Detailed Brochure (Optional)</label>
                        <div className="border-2 border-dashed border-gray-700 rounded-xl p-6 bg-gray-950 flex flex-col justify-center items-center relative hover:border-cyan-500 transition-all group">
                          <input type="file" onChange={(e) => setBrochureFile(e.target.files[0])} accept=".pdf,image/*" className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" />
                          <FileText className="w-8 h-8 text-gray-600 group-hover:text-cyan-400 mb-2 transition-colors" />
                          <p className="text-sm font-medium text-white">{brochureFile ? brochureFile.name : "Upload a PDF or Image brochure"}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </form>
              </div>

              <div className="px-8 py-5 border-t border-gray-800 bg-gray-900 shrink-0 flex justify-end gap-4 rounded-b-3xl">
                <button type="button" onClick={closeModal} className="px-6 py-2.5 font-bold text-gray-400 hover:text-white transition-colors">Cancel</button>
                <button form="hackathon-form" type="submit" disabled={formLoading} className="px-8 py-2.5 bg-white text-black hover:bg-gray-200 rounded-xl font-bold flex items-center gap-2 transition-all shadow-[0_0_15px_rgba(255,255,255,0.2)] disabled:opacity-50 disabled:cursor-not-allowed">
                  {formLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <UploadCloud className="w-5 h-5" />}
                  {editState ? "Save Changes" : "Publish Hackathon"}
                </button>
              </div>

            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}