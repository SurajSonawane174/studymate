import React, { useState, useEffect, useMemo } from "react";
import { Search, Quote, Building, FileText, Trash2, Edit2, Plus, UploadCloud, XCircle, Loader2, GraduationCap, Award, BookOpen, Link as LinkIcon, Copy, ChevronLeft, Users, Calendar } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { TextHoverEffect } from "../../components/Texthover"; 

const BACKEND_URL = "http://localhost:8080";

export default function Careers() {
  const [stories, setStories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  const [search, setSearch] = useState("");
  const [activeType, setActiveType] = useState("All");
  
  // NEW: Active Batch State
  const [activeBatch, setActiveBatch] = useState("All");
  const [selectedCompany, setSelectedCompany] = useState(null);
  
  // Modal States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editState, setEditState] = useState(null);
  const [formLoading, setFormLoading] = useState(false);

  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);
  const [inviteMis, setInviteMis] = useState("");
  const [generatedLink, setGeneratedLink] = useState("");
  const [inviteLoading, setInviteLoading] = useState(false);

  // AUTH LOGIC
  const sessionData = sessionStorage.getItem("user");
  const currentUser = sessionData ? JSON.parse(sessionData) : null;
  const isAdmin = currentUser?.role === "admin";

  const initialFormState = { 
    studentName: "", title: "", company: "", type: "Placement", 
    course: "B.Tech", branch: "CSE", batch: "", description: "" 
  };
  const [formData, setFormData] = useState(initialFormState);
  const [logoFile, setLogoFile] = useState(null);
  const [pdfFile, setPdfFile] = useState(null);

  useEffect(() => {
    const fetchStories = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (search) params.append('search', search);
        if (activeType !== 'All') params.append('type', activeType);

        const response = await fetch(`${BACKEND_URL}/api/careers?${params.toString()}`);
        if (!response.ok) throw new Error("Failed to fetch stories");
        
        const data = await response.json();
        setStories(data);
        setError(null);
        if (search) setSelectedCompany(null); 
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    const timeoutId = setTimeout(() => fetchStories(), 400);
    return () => clearTimeout(timeoutId);
  }, [search, activeType]);

  // ==========================================
  // DYNAMIC BATCHES & GROUPING LOGIC
  // ==========================================
  
  // 1. Automatically find all unique batches in the database
  const availableBatches = useMemo(() => {
    const batches = new Set(stories.map(s => s.batch));
    // Convert to array and sort descending (newest first)
    return ["All", ...Array.from(batches).sort((a, b) => b.localeCompare(a))];
  }, [stories]);

  // 2. Group stories by company, respecting the selected batch
  const groupedCompanies = useMemo(() => {
    const groups = {};
    
    // First, filter the stories by the selected batch
    const batchFilteredStories = activeBatch === "All" 
      ? stories 
      : stories.filter(s => s.batch === activeBatch);

    // Then, group them into companies
    batchFilteredStories.forEach(story => {
      const compName = story.company;
      if (!groups[compName]) {
        groups[compName] = {
          name: compName,
          logoUrl: story.companyLogoUrl || null,
          count: 0,
          stories: []
        };
      }
      groups[compName].count += 1;
      groups[compName].stories.push(story);
      
      if (!groups[compName].logoUrl && story.companyLogoUrl) {
         groups[compName].logoUrl = story.companyLogoUrl;
      }
    });
    return Object.values(groups).sort((a, b) => a.name.localeCompare(b.name));
  }, [stories, activeBatch]); // <-- Re-runs whenever stories OR activeBatch changes

  // We grab the specific stories to display directly from our grouped object!
  const storiesToDisplay = selectedCompany 
    ? groupedCompanies.find(c => c.name === selectedCompany)?.stories || []
    : [];

  // --- MANUAL FORM HANDLERS (ADMIN ONLY) ---
  const openModal = (story = null) => {
    if (!isAdmin) return; 
    if (story) {
      setEditState(story);
      setFormData({
        studentName: story.studentName, title: story.title, company: story.company,
        type: story.type, course: story.course, branch: story.branch,
        batch: story.batch, description: story.description
      });
    } else {
      setEditState(null);
      setFormData({ ...initialFormState, company: selectedCompany || "", batch: activeBatch !== "All" ? activeBatch : "" });
    }
    setLogoFile(null);
    setPdfFile(null);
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
    if (!isAdmin) return;
    setFormLoading(true);

    try {
      const submitData = new FormData();
      Object.keys(formData).forEach(key => submitData.append(key, formData[key]));
      
      if (logoFile) submitData.append('companyLogo', logoFile);
      if (pdfFile) submitData.append('experiencePdf', pdfFile);

      const url = editState ? `${BACKEND_URL}/api/careers/${editState._id}` : `${BACKEND_URL}/api/careers/new`;
      const method = editState ? "PUT" : "POST";

      const response = await fetch(url, { method, credentials: "include", body: submitData });
      const result = await response.json();

      if (!response.ok) throw new Error(result.message || "Failed to save story");

      if (editState) setStories(prev => prev.map(s => s._id === result._id ? result : s));
      else setStories(prev => [result, ...prev]);
      
      closeModal();
    } catch (err) {
      alert(err.message);
    } finally {
      setFormLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!isAdmin) return; 
    if (!window.confirm("Are you sure you want to delete this success story?")) return;
    try {
      const response = await fetch(`${BACKEND_URL}/api/careers/${id}`, { method: 'DELETE', credentials: 'include' });
      if (!response.ok) throw new Error("Failed to delete");
      setStories(prev => prev.filter(s => s._id !== id));
      
      if (selectedCompany) {
         const remainingInCompany = stories.filter(s => s.company === selectedCompany && s._id !== id);
         if (remainingInCompany.length === 0) setSelectedCompany(null);
      }
    } catch (err) {
      alert(err.message);
    }
  };

  // --- GENERATE INVITE HANDLER (ADMIN ONLY) ---
  const handleGenerateInvite = async (e) => {
    e.preventDefault();
    if (!isAdmin) return;
    setInviteLoading(true);
    setGeneratedLink("");

    try {
      const response = await fetch(`${BACKEND_URL}/api/careers/invite`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ mis: inviteMis })
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Failed to generate invite");

      setGeneratedLink(data.inviteLink);
    } catch (err) {
      alert(err.message);
    } finally {
      setInviteLoading(false);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(generatedLink);
    alert("Link copied to clipboard!");
  };

  return (
    <div className="min-h-screen bg-black text-white pt-24 pb-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      
      {/* HEADER */}
      <TextHoverEffect text="Success" />
      <div className="text-center mb-12 relative z-20">
        <h2 className="text-4xl md:text-5xl lg:text-6xl font-bold bg-clip-text text-transparent bg-gradient-to-b from-neutral-200 to-neutral-500">
          Placement Highlights
        </h2>
        <p className="text-neutral-400 mt-4 text-lg">Learn from the interview experiences of our alumni</p>
      </div>

      {/* ACTION BAR */}
      <div className="flex flex-col md:flex-row gap-4 mb-12 justify-between items-center bg-zinc-900/50 p-4 rounded-2xl border border-zinc-800">
        
        {/* Search */}
        <div className="relative w-full md:w-1/4">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500 w-5 h-5" />
          <input type="text" placeholder="Search by company..." value={search} onChange={(e) => setSearch(e.target.value)} className="w-full pl-12 pr-4 py-3 bg-black border border-zinc-800 rounded-xl outline-none focus:border-blue-500 transition-all" />
        </div>

        {/* Filters Area */}
        <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto overflow-x-auto">
          
          {/* Batch Dropdown */}
          <div className="relative flex-shrink-0">
            <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none">
              <Calendar className="h-4 w-4 text-zinc-500" />
            </div>
            <select 
              value={activeBatch} 
              onChange={(e) => { setActiveBatch(e.target.value); setSelectedCompany(null); }}
              className="pl-9 pr-8 py-3 bg-black border border-zinc-800 rounded-xl outline-none focus:border-blue-500 text-sm font-bold text-white appearance-none cursor-pointer w-full"
            >
              {availableBatches.map(batch => (
                <option key={batch} value={batch}>
                  {batch === "All" ? "All Batches" : `Batch ${batch}`}
                </option>
              ))}
            </select>
          </div>

          {/* Type Buttons */}
          <div className="flex bg-black rounded-xl p-1 border border-zinc-800 flex-shrink-0">
            {['All', 'Internship', 'Placement'].map(type => (
              <button key={type} onClick={() => { setActiveType(type); setSelectedCompany(null); }} className={`px-4 sm:px-6 py-2 rounded-lg text-sm font-bold transition-all ${activeType === type ? 'bg-blue-600 text-white' : 'text-zinc-400 hover:text-white hover:bg-zinc-900'}`}>
                {type}
              </button>
            ))}
          </div>
        </div>

        {/* Admin Buttons */}
        {isAdmin && (
          <div className="flex gap-3 w-full md:w-auto">
            <button onClick={() => { setIsInviteModalOpen(true); setGeneratedLink(""); setInviteMis(""); }} className="flex-1 md:flex-none px-4 py-3 bg-zinc-800 text-white rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-zinc-700 transition-colors border border-zinc-700">
              <LinkIcon size={18} /> Invite
            </button>
            <button onClick={() => openModal()} className="flex-1 md:flex-none px-4 py-3 bg-white text-black hover:bg-zinc-200 rounded-xl font-bold flex items-center justify-center gap-2 transition-colors">
              <Plus size={20} /> Add
            </button>
          </div>
        )}
      </div>

      {/* DYNAMIC CONTENT AREA */}
      {loading ? (
        <div className="flex justify-center py-20"><Loader2 className="animate-spin text-blue-500" size={40} /></div>
      ) : error ? (
        <div className="text-center py-20 text-red-400 bg-red-900/10 rounded-2xl border border-red-500/20"><XCircle className="w-12 h-12 mx-auto mb-4" /><p>{error}</p></div>
      ) : groupedCompanies.length === 0 ? (
        <div className="text-center py-20 bg-zinc-900/30 rounded-2xl border border-zinc-800"><GraduationCap className="w-16 h-16 text-zinc-700 mx-auto mb-4" /><h3 className="text-xl font-bold text-white">No Stories Found</h3></div>
      ) : (
        <>
          {/* VIEW 1: COMPANY FOLDERS */}
          {!selectedCompany && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {groupedCompanies.map((company) => (
                <div 
                  key={company.name} 
                  onClick={() => setSelectedCompany(company.name)}
                  className="bg-zinc-900/40 border border-zinc-800 rounded-3xl p-6 flex flex-col items-center justify-center text-center cursor-pointer hover:border-blue-500/50 hover:bg-zinc-800/40 transition-all group"
                >
                  <div className="w-20 h-20 rounded-2xl bg-white p-3 flex items-center justify-center overflow-hidden mb-4 shadow-lg shadow-white/5">
                    {company.logoUrl ? (
                      <img src={company.logoUrl} alt={company.name} className="w-full object-contain" />
                    ) : (
                      <Building className="text-black w-10 h-10"/>
                    )}
                  </div>
                  <h3 className="text-xl font-bold text-white group-hover:text-blue-400 transition-colors line-clamp-1">{company.name}</h3>
                  <div className="mt-2 flex items-center gap-1.5 px-3 py-1 bg-zinc-800 rounded-full text-xs font-bold text-zinc-300 border border-zinc-700">
                    <Users size={12} /> {company.count} {company.count === 1 ? 'Story' : 'Stories'}
                  </div>
                </div>
              ))}
            </motion.div>
          )}

          {/* VIEW 2: INDIVIDUAL STORIES FOR SELECTED COMPANY */}
          {selectedCompany && (
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
              
              <div className="flex flex-col md:flex-row md:items-center gap-4 mb-8">
                <button onClick={() => setSelectedCompany(null)} className="p-3 w-max bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 rounded-xl text-white transition-colors">
                  <ChevronLeft size={20} />
                </button>
                <div>
                  <h2 className="text-3xl font-bold text-white flex items-center gap-3">
                    {selectedCompany} {activeBatch !== "All" && <span className="text-lg text-blue-400">({activeBatch})</span>}
                  </h2>
                  <p className="text-zinc-400 text-sm mt-1">{storiesToDisplay.length} successful {storiesToDisplay.length === 1 ? 'candidate' : 'candidates'}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {storiesToDisplay.map((story) => (
                  <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} key={story._id} className="bg-zinc-900/40 border border-zinc-800 rounded-3xl p-6 flex flex-col group hover:border-blue-500/50 transition-all relative">
                    
                    {isAdmin && (
                      <div className="absolute top-4 right-4 z-10 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button onClick={() => openModal(story)} className="p-2 bg-blue-600/90 text-white rounded-lg shadow-lg hover:bg-blue-500"><Edit2 size={16} /></button>
                        <button onClick={() => handleDelete(story._id)} className="p-2 bg-red-600/90 text-white rounded-lg shadow-lg hover:bg-red-500"><Trash2 size={16} /></button>
                      </div>
                    )}

                    <div className="flex items-center gap-4 mb-6 mt-2">
                      <div>
                        <h3 className="text-xl font-bold text-white group-hover:text-blue-400 transition-colors">{story.studentName}</h3>
                        <div className="flex items-center gap-1.5 text-sm text-zinc-400 font-medium mt-1">
                          {story.title}
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2 mb-6">
                      <span className="px-3 py-1.5 text-[10px] font-bold uppercase rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/20 flex items-center gap-1">
                        <Award size={10} /> {story.type}
                      </span>
                      <span className="px-3 py-1.5 text-[10px] font-bold uppercase rounded-full bg-zinc-800 text-zinc-300 border border-zinc-700 flex items-center gap-1">
                        <BookOpen size={10} /> {story.course} - {story.branch}
                      </span>
                      <span className="px-3 py-1.5 text-[10px] font-bold uppercase rounded-full bg-zinc-800 text-zinc-300 border border-zinc-700 flex items-center gap-1">
                        <GraduationCap size={10} /> Batch {story.batch}
                      </span>
                    </div>

                    <div className="bg-black/40 rounded-2xl p-5 mb-6 border border-zinc-800/50 flex-1 relative">
                      <Quote size={24} className="absolute -top-3 -left-2 text-zinc-800" />
                      <p className="text-zinc-400 text-sm italic line-clamp-4 leading-relaxed relative z-10">
                        {story.description}
                      </p>
                    </div>

                    {story.experiencePdfUrl ? (
                      <a href={story.experiencePdfUrl} target="_blank" rel="noreferrer" className="w-full py-4 bg-white text-black rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-zinc-200 transition-colors">
                        <FileText size={18} /> Read Prep Journey
                      </a>
                    ) : (
                       <div className="w-full py-4 bg-zinc-900 text-zinc-600 rounded-2xl font-bold flex items-center justify-center gap-2 cursor-not-allowed border border-zinc-800">
                        <FileText size={18} /> No PDF Attached
                      </div>
                    )}
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}
        </>
      )}

      {/* --- ADD/EDIT MODAL --- */}
      <AnimatePresence>
        {isModalOpen && isAdmin && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-sm p-4 sm:p-6">
             <motion.div initial={{ scale: 0.95, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95, y: 20 }} className="bg-zinc-950 border border-zinc-800 rounded-3xl w-full max-w-4xl flex flex-col shadow-2xl max-h-[90vh]">
              
              <div className="flex justify-between items-center px-8 py-6 border-b border-zinc-800 bg-zinc-900 shrink-0 rounded-t-3xl">
                <div>
                  <h2 className="text-2xl font-bold text-white">{editState ? "Edit Success Story" : "Add Success Story"}</h2>
                </div>
                <button onClick={closeModal} className="p-2 text-zinc-400 hover:text-red-400 bg-zinc-800 rounded-full transition-colors"><XCircle size={20} /></button>
              </div>

              <div className="overflow-y-auto p-8 custom-scrollbar">
                <form id="career-form" onSubmit={handleFormSubmit} className="space-y-8">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-zinc-500 uppercase tracking-wider ml-1">Student Name *</label>
                      <input required type="text" name="studentName" value={formData.studentName} onChange={handleInputChange} className="w-full px-5 py-3.5 bg-zinc-900 border border-zinc-800 rounded-xl focus:border-blue-500 outline-none text-white transition-all" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-zinc-500 uppercase tracking-wider ml-1">Role/Title *</label>
                      <input required type="text" name="title" value={formData.title} onChange={handleInputChange} className="w-full px-5 py-3.5 bg-zinc-900 border border-zinc-800 rounded-xl focus:border-blue-500 outline-none text-white transition-all" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-zinc-500 uppercase tracking-wider ml-1">Company *</label>
                      <input required type="text" name="company" value={formData.company} onChange={handleInputChange} className="w-full px-5 py-3.5 bg-zinc-900 border border-zinc-800 rounded-xl focus:border-blue-500 outline-none text-white transition-all" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-zinc-500 uppercase tracking-wider ml-1">Batch Year *</label>
                      <input required type="text" name="batch" value={formData.batch} onChange={handleInputChange} className="w-full px-5 py-3.5 bg-zinc-900 border border-zinc-800 rounded-xl focus:border-blue-500 outline-none text-white transition-all" />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-zinc-500 uppercase tracking-wider ml-1">Course *</label>
                      <select name="course" value={formData.course} onChange={handleInputChange} className="w-full px-5 py-3.5 bg-zinc-900 border border-zinc-800 rounded-xl focus:border-blue-500 outline-none text-white appearance-none">
                        <option>B.Tech</option><option>M.Tech</option><option>BCA</option><option>MCA</option><option>B.Sc</option><option>M.Sc</option><option>Other</option>
                      </select>
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-zinc-500 uppercase tracking-wider ml-1">Branch *</label>
                      <select name="branch" value={formData.branch} onChange={handleInputChange} className="w-full px-5 py-3.5 bg-zinc-900 border border-zinc-800 rounded-xl focus:border-blue-500 outline-none text-white appearance-none">
                        <option>CSE</option><option>IT</option><option>AI/DS</option><option>ECE</option><option>EE</option><option>ME</option><option>CE</option><option>Other</option>
                      </select>
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-zinc-500 uppercase tracking-wider ml-1">Type *</label>
                      <select name="type" value={formData.type} onChange={handleInputChange} className="w-full px-5 py-3.5 bg-zinc-900 border border-zinc-800 rounded-xl focus:border-blue-500 outline-none text-white appearance-none">
                        <option>Placement</option><option>Internship</option>
                      </select>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-bold text-zinc-500 uppercase tracking-wider ml-1">Short Highlight Quote *</label>
                    <textarea required rows="3" name="description" value={formData.description} onChange={handleInputChange} className="w-full px-5 py-3.5 bg-zinc-900 border border-zinc-800 rounded-xl focus:border-blue-500 outline-none resize-none text-white transition-all" />
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="border-2 border-dashed border-zinc-800 rounded-2xl p-6 bg-zinc-900/50 flex flex-col items-center hover:border-blue-500 transition-all relative group">
                      <input type="file" accept="image/*" onChange={e => setLogoFile(e.target.files[0])} className="absolute inset-0 opacity-0 cursor-pointer" required={!editState} />
                      <UploadCloud className="text-zinc-500 mb-2 group-hover:text-blue-500 transition-colors" size={28} />
                      <p className="text-sm font-bold text-center text-white">{logoFile ? logoFile.name : "Company Logo Image"}</p>
                    </div>
                    
                    <div className="border-2 border-dashed border-zinc-800 rounded-2xl p-6 bg-zinc-900/50 flex flex-col items-center hover:border-blue-500 transition-all relative group">
                      <input type="file" accept=".pdf" onChange={e => setPdfFile(e.target.files[0])} className="absolute inset-0 opacity-0 cursor-pointer" />
                      <FileText className="text-zinc-500 mb-2 group-hover:text-blue-500 transition-colors" size={28} />
                      <p className="text-sm font-bold text-center text-white">{pdfFile ? pdfFile.name : "Experience PDF (Optional)"}</p>
                    </div>
                  </div>
                </form>
              </div>

              <div className="px-8 py-5 border-t border-zinc-800 bg-zinc-900 shrink-0 flex justify-end gap-4 rounded-b-3xl">
                <button type="button" onClick={closeModal} className="px-6 py-2.5 font-bold text-zinc-400 hover:text-white transition-colors">Cancel</button>
                <button form="career-form" type="submit" disabled={formLoading} className="px-8 py-2.5 bg-white text-black hover:bg-zinc-200 rounded-xl font-bold flex items-center gap-2 transition-all disabled:opacity-50">
                  {formLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Award className="w-5 h-5" />}
                  {editState ? "Save Changes" : "Publish Story"}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* --- INVITE MODAL --- */}
      <AnimatePresence>
        {isInviteModalOpen && isAdmin && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-sm p-4">
             <motion.div initial={{ scale: 0.95, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95, y: 20 }} className="bg-zinc-950 border border-zinc-800 rounded-3xl w-full max-w-md flex flex-col shadow-2xl">
              <div className="flex justify-between items-center px-6 py-5 border-b border-zinc-800 bg-zinc-900 shrink-0 rounded-t-3xl">
                <h2 className="text-xl font-bold text-white">Generate Request Link</h2>
                <button onClick={() => setIsInviteModalOpen(false)} className="p-2 text-zinc-400 hover:text-red-400 bg-zinc-800 rounded-full transition-colors"><XCircle size={20} /></button>
              </div>

              <div className="p-6">
                <p className="text-sm text-zinc-400 mb-6">Create a secure, one-time link for a student to submit their interview experience. The link expires in 7 days.</p>
                
                {!generatedLink ? (
                  <form onSubmit={handleGenerateInvite} className="space-y-4">
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-zinc-500 uppercase tracking-wider ml-1">Student MIS Number *</label>
                      <input required type="text" value={inviteMis} onChange={(e) => setInviteMis(e.target.value)} placeholder="e.g. 112003123" className="w-full px-5 py-3.5 bg-zinc-900 border border-zinc-800 rounded-xl focus:border-blue-500 outline-none text-white transition-all" />
                    </div>
                    <button type="submit" disabled={inviteLoading || !inviteMis} className="w-full py-3.5 bg-blue-600 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-blue-500 transition-all disabled:opacity-50 text-white mt-4">
                      {inviteLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <LinkIcon className="w-5 h-5" />} Generate Link
                    </button>
                  </form>
                ) : (
                  <div className="space-y-4">
                    <div className="p-4 bg-green-500/10 border border-green-500/20 rounded-xl text-center">
                      <p className="text-green-400 font-bold mb-1">Link Generated Successfully!</p>
                      <p className="text-xs text-green-500/80">This link can only be used once.</p>
                    </div>
                    
                    <div className="flex items-center gap-2 bg-zinc-900 p-2 rounded-xl border border-zinc-800">
                      <input type="text" readOnly value={generatedLink} className="w-full bg-transparent text-sm text-zinc-300 px-2 outline-none" />
                      <button onClick={copyToClipboard} className="p-2.5 bg-zinc-800 hover:bg-zinc-700 text-white rounded-lg transition-colors" title="Copy Link">
                        <Copy size={16} />
                      </button>
                    </div>

                    <button onClick={() => { setGeneratedLink(""); setInviteMis(""); setIsInviteModalOpen(false); }} className="w-full py-3 mt-2 bg-zinc-800 rounded-xl font-bold hover:bg-zinc-700 transition-all text-white">
                      Close
                    </button>
                  </div>
                )}               
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}