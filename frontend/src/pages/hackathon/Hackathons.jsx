import { useState, useEffect } from "react";
import { Search, MapPin, Calendar, ExternalLink, Trophy, Users, XCircle, Loader2, Clock, FileText, Trash2, Edit2, Plus, UploadCloud, Info, Link as LinkIcon, Image as ImageIcon } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Cover } from '../../components/Cover';
import { TextHoverEffect } from "../../components/Texthover";

const BACKEND_URL = "http://localhost:8080";

export default function Hackathons() {
  const [hackathons, setHackathons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Filters
  const [search, setSearch] = useState("");
  const [activeMode, setActiveMode] = useState("All");

  // Modal & Form State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editState, setEditState] = useState(null); 
  const [formLoading, setFormLoading] = useState(false);
  
  // ==========================================
  // AUTHENTICATION STATE
  // ==========================================
  const sessionData = sessionStorage.getItem("user");
  const currentUser = sessionData ? JSON.parse(sessionData) : null;
  
  // Safely check for admin status
  const isAdmin = currentUser?.role === "admin";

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

  // --- FORM HANDLERS ---
  const openModal = (hackathon = null) => {
    if (hackathon) {
      setEditState(hackathon);
      setFormData({
        title: hackathon.title,
        organization: hackathon.organization,
        description: hackathon.description,
        date: formatDateForInput(hackathon.date),
        registrationDeadline: formatDateForInput(hackathon.registrationDeadline),
        mode: hackathon.mode,
        location: hackathon.location || "",
        registrationLink: hackathon.registrationLink,
        tags: hackathon.tags ? hackathon.tags.join(", ") : ""
      });
    } else {
      setEditState(null);
      setFormData(initialFormState);
    }
    setBannerFile(null);
    setBrochureFile(null);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditState(null);
    setFormData(initialFormState);
  };

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setFormLoading(true);

    try {
      const submitData = new FormData();
      Object.keys(formData).forEach(key => submitData.append(key, formData[key]));
      
      if (bannerFile) submitData.append('banner', bannerFile);
      if (brochureFile) submitData.append('brochure', brochureFile);

      const url = editState ? `${BACKEND_URL}/api/hackathons/${editState._id}` : `${BACKEND_URL}/api/hackathons/new`;
      const method = editState ? "PUT" : "POST";

      const response = await fetch(url, { method, credentials: "include", body: submitData });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.message || "Failed to save hackathon");
      }

      const savedHackathon = await response.json();

      if (editState) {
        setHackathons(prev => prev.map(h => h._id === savedHackathon._id ? savedHackathon : h));
      } else {
        setHackathons(prev => [savedHackathon, ...prev].sort((a, b) => new Date(a.date) - new Date(b.date)));
      }

      closeModal();
    } catch (err) {
      alert(err.message);
    } finally {
      setFormLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this hackathon?")) return;
    try {
      const response = await fetch(`${BACKEND_URL}/api/hackathons/${id}`, { method: 'DELETE', credentials: 'include' });
      if (!response.ok) throw new Error("Failed to delete");
      setHackathons(prev => prev.filter(h => h._id !== id));
    } catch (err) {
      alert(err.message);
    }
  };

  // --- SAFETY GUARD ---
  // If session data is somehow entirely missing on this protected route, show a clean loading/auth state.
  if (sessionData === undefined) {
    return (
      <div className="min-h-screen bg-gray-950 flex justify-center items-center">
        <Loader2 className="w-10 h-10 animate-spin text-purple-500" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-950 text-white pt-24 pb-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      
      {/* HEADER */}
      <TextHoverEffect text="Hackathon" />
      <h1 className="text-4xl md:text-4xl lg:text-6xl font-semibold max-w-7xl mx-auto text-center mt-2 relative z-20 py-2 bg-clip-text text-transparent bg-gradient-to-b from-neutral-800 via-neutral-700 to-neutral-700 dark:from-neutral-800 dark:via-white dark:to-white">
        Build Bold Ideas at warp speed<br /> with <Cover>Code & Data</Cover>
      </h1>

      {/* ACTION BAR */}
      <div className="flex flex-col md:flex-row gap-4 mb-12 justify-between items-center bg-gray-900/50 p-4 rounded-2xl border border-gray-800 mt-12">
        <div className="relative w-full md:w-1/3">
          <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-500 w-5 h-5" />
          <input type="text" placeholder="Search events..." value={search} onChange={(e) => setSearch(e.target.value)} className="w-full pl-12 pr-4 py-3 bg-gray-950 border border-gray-800 rounded-xl text-white focus:outline-none focus:border-purple-500 transition-all" />
        </div>

        <div className="flex bg-gray-950 rounded-xl p-1 border border-gray-800 w-full md:w-auto overflow-x-auto">
          {['All', 'Online', 'Offline', 'Hybrid'].map(mode => (
            <button key={mode} onClick={() => setActiveMode(mode)} className={`flex-1 md:flex-none px-6 py-2 rounded-lg text-sm font-bold transition-all ${activeMode === mode ? 'bg-purple-600 text-white shadow-lg' : 'text-gray-400 hover:text-white hover:bg-gray-800'}`}>
              {mode}
            </button>
          ))}
        </div>

        {isAdmin && (
            <button onClick={() => openModal()} className="w-full md:w-auto px-6 py-3 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-bold flex items-center justify-center gap-2 transition-all shadow-lg shadow-blue-500/20">
          <Plus className="w-5 h-5" /> Post Hackathon
        </button>
        )}
      </div>

      {/* GRID DISPLAY */}
      {loading ? (
        <div className="flex justify-center items-center py-20"><Loader2 className="w-10 h-10 animate-spin text-purple-500" /></div>
      ) : error ? (
        <div className="text-center py-20 text-red-400 bg-red-900/10 rounded-2xl border border-red-500/20"><XCircle className="w-12 h-12 mx-auto mb-4" /><p>{error}</p></div>
      ) : hackathons.length === 0 ? (
        <div className="text-center py-20 bg-gray-900/30 rounded-2xl border border-gray-800"><Trophy className="w-16 h-16 text-gray-700 mx-auto mb-4" /><h3 className="text-xl font-bold text-white">No Hackathons Found</h3></div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {hackathons.map((hackathon) => {
            const isClosed = new Date(hackathon.registrationDeadline) < new Date();
            
            // Safely check for uploader permissions using optional chaining throughout
            const isUploader = hackathon.postedBy?._id === currentUser?._id || hackathon.postedBy === currentUser?._id;
            const canManage = isUploader || isAdmin;
            
            return (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} key={hackathon._id} className="bg-gray-900 border border-gray-800 rounded-3xl overflow-hidden hover:border-purple-500/50 hover:shadow-[0_0_30px_rgba(168,85,247,0.15)] transition-all duration-300 flex flex-col group relative">
                
                {/* MANAGEMENT BUTTONS (Always visible if authorized) */}
                {canManage && (
                  <div className="absolute top-4 right-4 z-30 flex gap-2">
                    <button onClick={() => openModal(hackathon)} className="p-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg shadow-lg border border-blue-400/30 transition-colors" title="Edit Hackathon">
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button onClick={() => handleDelete(hackathon._id)} className="p-2 bg-red-600 hover:bg-red-500 text-white rounded-lg shadow-lg border border-red-400/30 transition-colors" title="Delete Hackathon">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                )}

                <div className="h-48 w-full overflow-hidden relative">
                  <div className="absolute inset-0 bg-gradient-to-t from-gray-900 via-transparent to-transparent z-10"></div>
                  <img src={hackathon.bannerUrl} alt={hackathon.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  
                  {/* Mode Badge (Top Left) */}
                  <span className="absolute top-4 left-4 z-20 px-3 py-1 bg-black/60 backdrop-blur-md border border-white/10 text-xs font-bold rounded-full text-white">
                    {hackathon.mode}
                  </span>

                  {/* PROMINENT STATUS BADGE (Bottom Right) */}
                  <div className={`absolute bottom-4 right-4 z-20 flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold shadow-xl border backdrop-blur-md transition-colors ${
                    isClosed 
                      ? 'bg-red-500/20 border-red-500/50 text-red-200' 
                      : 'bg-green-500/20 border-green-500/50 text-green-200'
                  }`}>
                    <span className={`w-2 h-2 rounded-full ${isClosed ? 'bg-red-500' : 'bg-green-400 animate-pulse'}`}></span>
                    {isClosed ? 'Registration Closed' : 'Registration Open'}
                  </div>
                </div>

                <div className="p-6 flex-1 flex flex-col">
                  <div className="flex justify-between items-start mb-2">
                    <div className="flex items-center gap-2 text-sm text-purple-400 font-bold uppercase tracking-wide"><Users className="w-4 h-4" /> {hackathon.organization}</div>
                    
                    {/* Small inner deadline text */}
                    {hackathon.registrationDeadline && (
                      <div className="flex items-center gap-1.5 text-xs font-medium text-gray-400">
                        <Clock className="w-3.5 h-3.5" /> 
                        By {new Date(hackathon.registrationDeadline).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                      </div>
                    )}
                  </div>
                  
                  <h3 className="text-2xl font-bold text-white mb-3 leading-tight line-clamp-2">{hackathon.title}</h3>
                  <p className="text-gray-400 text-sm mb-6 line-clamp-2">{hackathon.description}</p>

                  <div className="mt-auto space-y-3 mb-6">
                    <div className="flex items-center gap-3 text-gray-300 text-sm font-medium">
                      <div className="w-8 h-8 rounded-full bg-blue-500/10 flex items-center justify-center text-blue-400 shrink-0"><Calendar className="w-4 h-4" /></div>
                      Event: {new Date(hackathon.date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}
                    </div>
                    <div className="flex items-center gap-3 text-gray-300 text-sm font-medium">
                      <div className="w-8 h-8 rounded-full bg-purple-500/10 flex items-center justify-center text-purple-400 shrink-0"><MapPin className="w-4 h-4" /></div>
                      {hackathon.location}
                    </div>
                  </div>

                  <div className="flex items-center gap-3 mt-auto">
                    <a href={isClosed ? undefined : hackathon.registrationLink} target={isClosed ? "_self" : "_blank"} rel="noopener noreferrer" className={`flex-1 py-3 px-4 rounded-xl font-bold flex items-center justify-center gap-2 transition-all shadow-lg ${isClosed ? 'bg-gray-800 text-gray-500 cursor-not-allowed border border-gray-700' : 'bg-purple-600 hover:bg-purple-500 text-white shadow-purple-500/25'}`}>
                      {isClosed ? 'View Details' : 'Register Now'} {!isClosed && <ExternalLink className="w-4 h-4" />}
                    </a>
                    {hackathon.brochureUrl && (
                      <a href={hackathon.brochureUrl} target="_blank" rel="noopener noreferrer" title="View Brochure" className="p-3 bg-gray-800 hover:bg-gray-700 text-gray-300 hover:text-white border border-gray-700 rounded-xl transition-colors"><FileText className="w-5 h-5" /></a>
                    )}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* --- REDESIGNED ADD/EDIT MODAL --- */}
      <AnimatePresence>
        {isModalOpen && (
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 sm:p-6"
          >
            <motion.div 
              initial={{ scale: 0.95, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95, y: 20 }}
              className="bg-gray-950 border border-gray-800 rounded-3xl w-full max-w-4xl flex flex-col shadow-2xl max-h-[90vh]"
            >
              {/* MODAL HEADER (Fixed) */}
              <div className="flex justify-between items-center px-8 py-6 border-b border-gray-800 bg-gray-900 shrink-0 rounded-t-3xl">
                <div>
                  <h2 className="text-2xl font-bold text-white">{editState ? "Edit Hackathon Details" : "Host a New Hackathon"}</h2>
                  <p className="text-gray-400 text-sm mt-1">Fill in the details below to publish your event to the community.</p>
                </div>
                <button onClick={closeModal} className="p-2 text-gray-400 hover:text-red-400 hover:bg-red-500/10 rounded-full transition-colors"><XCircle className="w-7 h-7" /></button>
              </div>

              {/* MODAL BODY (Scrollable) */}
              <div className="overflow-y-auto p-8 custom-scrollbar">
                <form id="hackathon-form" onSubmit={handleFormSubmit} className="space-y-10">
                  
                  {/* SECTION 1: Basic Info */}
                  <div className="bg-gray-900/50 p-6 rounded-2xl border border-gray-800/60">
                    <div className="flex items-center gap-2 mb-6 border-b border-gray-800 pb-3 text-purple-400">
                      <Info className="w-5 h-5" /> <h3 className="text-lg font-bold text-white">1. Basic Information</h3>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2 md:col-span-2">
                        <label className="text-sm font-semibold text-gray-300">Hackathon Title *</label>
                        <input required type="text" name="title" value={formData.title} onChange={handleInputChange} placeholder="e.g. Global Web3 Buildathon 2026" className="w-full px-4 py-3 bg-gray-950 border border-gray-800 rounded-xl focus:border-purple-500 focus:ring-1 focus:ring-purple-500 outline-none text-lg font-medium" />
                      </div>
                      
                      <div className="space-y-2 md:col-span-2">
                        <label className="text-sm font-semibold text-gray-300">Organization / Host Name *</label>
                        <input required type="text" name="organization" value={formData.organization} onChange={handleInputChange} placeholder="e.g. MIT CS Club, Google Developer Groups" className="w-full px-4 py-3 bg-gray-950 border border-gray-800 rounded-xl focus:border-purple-500 outline-none" />
                      </div>

                      <div className="space-y-2 md:col-span-2">
                        <label className="text-sm font-semibold text-gray-300">Full Description *</label>
                        <textarea required rows="4" name="description" value={formData.description} onChange={handleInputChange} placeholder="Describe the themes, prizes, and requirements..." className="w-full px-4 py-3 bg-gray-950 border border-gray-800 rounded-xl focus:border-purple-500 outline-none resize-none" />
                      </div>
                    </div>
                  </div>

                  {/* SECTION 2: Dates & Logistics */}
                  <div className="bg-gray-900/50 p-6 rounded-2xl border border-gray-800/60">
                    <div className="flex items-center gap-2 mb-6 border-b border-gray-800 pb-3 text-blue-400">
                      <Calendar className="w-5 h-5" /> <h3 className="text-lg font-bold text-white">2. Logistics & Dates</h3>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <label className="text-sm font-semibold text-gray-300">Event Date *</label>
                        <input required type="date" name="date" value={formData.date} onChange={handleInputChange} className="w-full px-4 py-3 bg-gray-950 border border-gray-800 rounded-xl focus:border-purple-500 outline-none" />
                      </div>

                      <div className="space-y-2">
                        <label className="text-sm font-semibold text-gray-300">Registration Deadline *</label>
                        <input required type="date" name="registrationDeadline" value={formData.registrationDeadline} onChange={handleInputChange} className="w-full px-4 py-3 bg-gray-950 border border-gray-800 rounded-xl focus:border-purple-500 outline-none" />
                      </div>

                      <div className="space-y-2">
                        <label className="text-sm font-semibold text-gray-300">Event Mode *</label>
                        <select name="mode" value={formData.mode} onChange={handleInputChange} className="w-full px-4 py-3 bg-gray-950 border border-gray-800 rounded-xl focus:border-purple-500 outline-none appearance-none cursor-pointer">
                          <option>Online</option>
                          <option>Offline</option>
                          <option>Hybrid</option>
                        </select>
                      </div>

                      <div className="space-y-2">
                        <label className="text-sm font-semibold text-gray-300">Location *</label>
                        <input required type="text" name="location" value={formData.location} onChange={handleInputChange} placeholder="City, Venue, or Virtual Platform" className="w-full px-4 py-3 bg-gray-950 border border-gray-800 rounded-xl focus:border-purple-500 outline-none" />
                      </div>
                    </div>
                  </div>

                  {/* SECTION 3: Links & Media */}
                  <div className="bg-gray-900/50 p-6 rounded-2xl border border-gray-800/60">
                    <div className="flex items-center gap-2 mb-6 border-b border-gray-800 pb-3 text-green-400">
                      <LinkIcon className="w-5 h-5" /> <h3 className="text-lg font-bold text-white">3. Links & Media</h3>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <label className="text-sm font-semibold text-gray-300">Registration URL *</label>
                        <input required type="url" name="registrationLink" value={formData.registrationLink} onChange={handleInputChange} placeholder="https://devfolio.co/..." className="w-full px-4 py-3 bg-gray-950 border border-gray-800 rounded-xl focus:border-purple-500 outline-none" />
                      </div>

                      <div className="space-y-2">
                        <label className="text-sm font-semibold text-gray-300">Tags (Comma Separated)</label>
                        <input type="text" name="tags" value={formData.tags} onChange={handleInputChange} placeholder="Web3, AI, Open Source" className="w-full px-4 py-3 bg-gray-950 border border-gray-800 rounded-xl focus:border-purple-500 outline-none" />
                      </div>

                      <div className="space-y-2 md:col-span-2 mt-2">
                        <label className="text-sm font-semibold text-gray-300">Event Banner Image {editState ? <span className="text-gray-500 font-normal">(Leave blank to keep current)</span> : "*"}</label>
                        <div className="border-2 border-dashed border-gray-700 rounded-xl p-8 bg-gray-950 flex flex-col justify-center items-center relative hover:border-purple-500 hover:bg-purple-500/5 transition-all group">
                          <input type="file" onChange={(e) => setBannerFile(e.target.files[0])} accept="image/*" className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" required={!editState} />
                          <ImageIcon className="w-10 h-10 text-gray-600 group-hover:text-purple-400 mb-3 transition-colors" />
                          <p className="text-base font-medium text-white">{bannerFile ? bannerFile.name : "Click to upload banner image"}</p>
                          <p className="text-sm text-gray-500 mt-1">16:9 ratio recommended (JPG, PNG)</p>
                        </div>
                      </div>

                      <div className="space-y-2 md:col-span-2">
                        <label className="text-sm font-semibold text-gray-300">Detailed Brochure / Rules (Optional)</label>
                        <div className="border-2 border-dashed border-gray-700 rounded-xl p-6 bg-gray-950 flex flex-col justify-center items-center relative hover:border-blue-500 hover:bg-blue-500/5 transition-all group">
                          <input type="file" onChange={(e) => setBrochureFile(e.target.files[0])} accept=".pdf,image/*" className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" />
                          <FileText className="w-8 h-8 text-gray-600 group-hover:text-blue-400 mb-2 transition-colors" />
                          <p className="text-sm font-medium text-white">{brochureFile ? brochureFile.name : "Upload a PDF or Image brochure"}</p>
                        </div>
                      </div>
                    </div>
                  </div>

                </form>
              </div>

              {/* MODAL FOOTER (Fixed) */}
              <div className="px-8 py-5 border-t border-gray-800 bg-gray-900 shrink-0 flex justify-end gap-4 rounded-b-3xl">
                <button type="button" onClick={closeModal} className="px-6 py-2.5 font-bold text-gray-400 hover:text-white transition-colors">Cancel</button>
                <button form="hackathon-form" type="submit" disabled={formLoading} className="px-8 py-2.5 bg-purple-600 hover:bg-purple-500 text-white rounded-xl font-bold flex items-center gap-2 transition-all shadow-lg shadow-purple-500/25 disabled:opacity-50 disabled:cursor-not-allowed">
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