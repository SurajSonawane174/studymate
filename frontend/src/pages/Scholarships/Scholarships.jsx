import React, { useState, useEffect } from "react";
import { Search, GraduationCap, Clock, MapPin, Building, FileText, Trash2, Edit2, Plus, UploadCloud, XCircle, Loader2, ExternalLink, Calendar, CheckSquare, IndianRupee } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { TextHoverEffect } from "../../components/Texthover";

const BACKEND_URL = "http://localhost:8080";

// CONSTANTS FOR DROPDOWNS & CHECKBOXES
const YEARS = ['First', 'Second', 'Third', 'Fourth', 'All'];
const COURSES = ['B.Tech', 'M.Tech', 'BCA', 'MCA', 'B.Sc', 'M.Sc', 'All'];
const CATEGORIES = ['Open', 'OBC', 'SC', 'ST', 'VJNT', 'SBC', 'EWS', 'All'];
const GENDERS = ['Male', 'Female', 'All'];

export default function Scholarships() {
  const [scholarships, setScholarships] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filters
  const [search, setSearch] = useState("");
  const [fYear, setFYear] = useState("All");
  const [fCourse, setFCourse] = useState("All");
  const [fCategory, setFCategory] = useState("All");
  const [fGender, setFGender] = useState("All");

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editState, setEditState] = useState(null);
  const [formLoading, setFormLoading] = useState(false);

  // AUTH LOGIC
  const sessionData = sessionStorage.getItem("user");
  const currentUser = sessionData ? JSON.parse(sessionData) : null;
  const isAdmin = currentUser?.role === "admin";

  const initialFormState = {
    title: "", provider: "", description: "", amount: "", deadline: "",
    applicationUrl: "", targetGender: "All",
    targetYears: ["All"], targetCourses: ["All"], targetCategories: ["All"]
  };
  const [formData, setFormData] = useState(initialFormState);
  const [docFile, setDocFile] = useState(null);

  useEffect(() => {
    const fetchScholarships = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (search) params.append('search', search);
        if (fYear !== 'All') params.append('year', fYear);
        if (fCourse !== 'All') params.append('course', fCourse);
        if (fCategory !== 'All') params.append('category', fCategory);
        if (fGender !== 'All') params.append('gender', fGender);

        const response = await fetch(`${BACKEND_URL}/api/scholarships?${params.toString()}`);
        if (!response.ok) throw new Error("Failed to fetch scholarships");
        
        const data = await response.json();
        setScholarships(data);
        setError(null);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    const timeoutId = setTimeout(() => fetchScholarships(), 400);
    return () => clearTimeout(timeoutId);
  }, [search, fYear, fCourse, fCategory, fGender]);

  // Array Toggle Helper for Checkboxes
  const toggleArrayItem = (field, item) => {
    setFormData(prev => {
      let currentArray = [...prev[field]];
      
      if (item === 'All') {
        currentArray = ['All']; // If 'All' is clicked, clear others
      } else {
        // Remove 'All' if a specific item is clicked
        currentArray = currentArray.filter(i => i !== 'All'); 
        if (currentArray.includes(item)) {
          currentArray = currentArray.filter(i => i !== item);
        } else {
          currentArray.push(item);
        }
        if (currentArray.length === 0) currentArray = ['All']; // Default back to All
      }
      return { ...prev, [field]: currentArray };
    });
  };

  const openModal = (scholarship = null) => {
    if (!isAdmin) return;
    if (scholarship) {
      setEditState(scholarship);
      setFormData({
        title: scholarship.title, provider: scholarship.provider, description: scholarship.description,
        amount: scholarship.amount, targetGender: scholarship.targetGender, applicationUrl: scholarship.applicationUrl,
        deadline: new Date(scholarship.deadline).toISOString().split('T')[0],
        targetYears: scholarship.targetYears, targetCourses: scholarship.targetCourses, targetCategories: scholarship.targetCategories
      });
    } else {
      setEditState(null);
      setFormData(initialFormState);
    }
    setDocFile(null);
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
      Object.keys(formData).forEach(key => {
        if (Array.isArray(formData[key])) {
          submitData.append(key, formData[key].join(',')); // Convert arrays to comma strings for multer
        } else {
          submitData.append(key, formData[key]);
        }
      });
      if (docFile) submitData.append('document', docFile);

      const url = editState ? `${BACKEND_URL}/api/scholarships/${editState._id}` : `${BACKEND_URL}/api/scholarships/new`;
      const method = editState ? "PUT" : "POST";

      const response = await fetch(url, { method, credentials: "include", body: submitData });
      if (!response.ok) throw new Error("Failed to save scholarship");
      const savedData = await response.json();

      if (editState) setScholarships(prev => prev.map(s => s._id === savedData._id ? savedData : s));
      else setScholarships(prev => [...prev, savedData].sort((a,b) => new Date(a.deadline) - new Date(b.deadline)));
      
      closeModal();
    } catch (err) {
      alert(err.message);
    } finally {
      setFormLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!isAdmin) return;
    if (!window.confirm("Are you sure you want to delete this scholarship?")) return;
    try {
      const response = await fetch(`${BACKEND_URL}/api/scholarships/${id}`, { method: 'DELETE', credentials: 'include' });
      if (!response.ok) throw new Error("Failed to delete");
      setScholarships(prev => prev.filter(s => s._id !== id));
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <div className="min-h-screen bg-black text-white pt-24 pb-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      
      {/* HEADER */}
      <TextHoverEffect text="Scholarships" />
      <div className="text-center mb-12 relative z-20">
        <h2 className="text-4xl md:text-5xl lg:text-6xl font-bold bg-clip-text text-transparent bg-gradient-to-b from-neutral-200 to-neutral-500">
          Financial Aid & Scholarships
        </h2>
        <p className="text-neutral-400 mt-4 text-lg">Find and apply for funding opportunities to support your education.</p>
      </div>

      {/* FILTER BAR */}
      <div className="flex flex-col md:flex-row flex-wrap gap-4 mb-12 bg-zinc-900/50 p-4 rounded-2xl border border-zinc-800">
        <div className="relative flex-grow md:w-1/4">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500 w-5 h-5" />
          <input type="text" placeholder="Search scholarships..." value={search} onChange={(e) => setSearch(e.target.value)} className="w-full pl-12 pr-4 py-3 bg-black border border-zinc-800 rounded-xl outline-none focus:border-green-500 transition-all text-white" />
        </div>

        <select value={fYear} onChange={(e) => setFYear(e.target.value)} className="px-4 py-3 bg-black border border-zinc-800 rounded-xl outline-none focus:border-green-500 text-sm font-bold appearance-none cursor-pointer flex-grow md:flex-grow-0">
          <option value="All">Year: All</option>
          {YEARS.filter(y=>y!=='All').map(y => <option key={y} value={y}>{y}</option>)}
        </select>
        <select value={fCourse} onChange={(e) => setFCourse(e.target.value)} className="px-4 py-3 bg-black border border-zinc-800 rounded-xl outline-none focus:border-green-500 text-sm font-bold appearance-none cursor-pointer flex-grow md:flex-grow-0">
          <option value="All">Course: All</option>
          {COURSES.filter(y=>y!=='All').map(c => <option key={c} value={c}>{c}</option>)}
        </select>
        <select value={fCategory} onChange={(e) => setFCategory(e.target.value)} className="px-4 py-3 bg-black border border-zinc-800 rounded-xl outline-none focus:border-green-500 text-sm font-bold appearance-none cursor-pointer flex-grow md:flex-grow-0">
          <option value="All">Caste: All</option>
          {CATEGORIES.filter(y=>y!=='All').map(c => <option key={c} value={c}>{c}</option>)}
        </select>
        <select value={fGender} onChange={(e) => setFGender(e.target.value)} className="px-4 py-3 bg-black border border-zinc-800 rounded-xl outline-none focus:border-green-500 text-sm font-bold appearance-none cursor-pointer flex-grow md:flex-grow-0">
          <option value="All">Gender: All</option>
          {GENDERS.filter(y=>y!=='All').map(g => <option key={g} value={g}>{g}</option>)}
        </select>

        {isAdmin && (
          <button onClick={() => openModal()} className="px-6 py-3 bg-green-600 hover:bg-green-500 text-white rounded-xl font-bold flex items-center justify-center gap-2 transition-all w-full md:w-auto">
            <Plus size={20} /> Add New
          </button>
        )}
      </div>

      {/* DISPLAY GRID */}
      {loading ? (
        <div className="flex justify-center py-20"><Loader2 className="animate-spin text-green-500 w-10 h-10" /></div>
      ) : error ? (
        <div className="text-center py-20 text-red-400 bg-red-900/10 rounded-2xl border border-red-500/20"><XCircle className="w-12 h-12 mx-auto mb-4" /><p>{error}</p></div>
      ) : scholarships.length === 0 ? (
        <div className="text-center py-20 bg-zinc-900/30 rounded-2xl border border-zinc-800"><GraduationCap className="w-16 h-16 text-zinc-700 mx-auto mb-4" /><h3 className="text-xl font-bold text-white">No Scholarships Found</h3></div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {scholarships.map((scholarship) => {
            const isClosed = new Date(scholarship.deadline) < new Date();

            return (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} key={scholarship._id} className="bg-zinc-900/40 border border-zinc-800 rounded-3xl p-6 flex flex-col group hover:border-green-500/50 transition-all relative">
                
                {isAdmin && (
                  <div className="absolute top-4 right-4 z-10 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => openModal(scholarship)} className="p-2 bg-blue-600 text-white rounded-lg shadow-lg"><Edit2 size={16} /></button>
                    <button onClick={() => handleDelete(scholarship._id)} className="p-2 bg-red-600 text-white rounded-lg shadow-lg"><Trash2 size={16} /></button>
                  </div>
                )}

                {/* OPEN / CLOSED BADGE */}
                <div className={`absolute -top-3 -right-3 z-10 px-4 py-1.5 rounded-full text-xs font-black uppercase shadow-lg border ${
                  isClosed ? 'bg-zinc-800 text-red-400 border-red-500/30' : 'bg-green-500 text-black border-green-400'
                }`}>
                  {isClosed ? 'Closed' : 'Accepting Applications'}
                </div>

                <div className="mb-4 mt-2">
                  <div className="text-sm text-green-400 font-bold tracking-wider mb-1 flex items-center gap-2">
                    <Building size={14} /> {scholarship.provider}
                  </div>
                  <h3 className="text-2xl font-bold text-white leading-tight mb-2">{scholarship.title}</h3>
                  <div className="flex items-center gap-2 text-zinc-300 font-medium bg-zinc-800/50 w-max px-3 py-1.5 rounded-lg border border-zinc-700">
                    <IndianRupee size={16} className="text-green-500"/> {scholarship.amount}
                  </div>
                </div>

                <p className="text-zinc-400 text-sm mb-6 line-clamp-3 flex-1">{scholarship.description}</p>

                <div className="space-y-3 mb-6 bg-black/40 p-4 rounded-xl border border-zinc-800/50">
                  <div className="flex items-start gap-2 text-xs text-zinc-300">
                    <CheckSquare size={14} className="text-zinc-500 mt-0.5 shrink-0" />
                    <span><strong className="text-white">Eligible Courses:</strong> {scholarship.targetCourses.join(', ')}</span>
                  </div>
                  <div className="flex items-start gap-2 text-xs text-zinc-300">
                    <CheckSquare size={14} className="text-zinc-500 mt-0.5 shrink-0" />
                    <span><strong className="text-white">Eligible Categories:</strong> {scholarship.targetCategories.join(', ')}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-zinc-200 font-bold border-t border-zinc-800 pt-3 mt-1">
                    <Clock size={16} className={isClosed ? 'text-red-400' : 'text-green-400'} /> 
                    Deadline: {new Date(scholarship.deadline).toLocaleDateString('en-US', { day:'numeric', month:'short', year:'numeric' })}
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <a href={scholarship.applicationUrl} target="_blank" rel="noopener noreferrer" className={`flex-1 py-3 px-4 rounded-xl font-bold flex items-center justify-center gap-2 transition-all ${isClosed ? 'bg-zinc-800 text-zinc-500 cursor-not-allowed border border-zinc-700' : 'bg-green-600 hover:bg-green-500 text-white'}`}>
                    Apply Now {!isClosed && <ExternalLink size={16} />}
                  </a>
                  {scholarship.documentUrl && (
                    <a href={scholarship.documentUrl} target="_blank" rel="noopener noreferrer" className="p-3 bg-zinc-800 hover:bg-zinc-700 text-white border border-zinc-700 rounded-xl transition-colors" title="Read Official Notice">
                      <FileText size={20} />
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
        {isModalOpen && isAdmin && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-sm p-4 sm:p-6">
            <motion.div initial={{ scale: 0.95, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95, y: 20 }} className="bg-zinc-950 border border-zinc-800 rounded-3xl w-full max-w-4xl flex flex-col shadow-2xl max-h-[90vh]">
              
              <div className="flex justify-between items-center px-8 py-6 border-b border-zinc-800 bg-zinc-900 shrink-0 rounded-t-3xl">
                <h2 className="text-2xl font-bold text-white">{editState ? "Edit Scholarship" : "Post New Scholarship"}</h2>
                <button onClick={closeModal} className="p-2 text-zinc-400 hover:text-red-400 bg-zinc-800 rounded-full transition-colors"><XCircle size={20} /></button>
              </div>

              <div className="overflow-y-auto p-8 custom-scrollbar">
                <form id="scholarship-form" onSubmit={handleFormSubmit} className="space-y-8">
                  
                  {/* Basic Details */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-zinc-500 uppercase tracking-wider ml-1">Scholarship Title *</label>
                      <input required type="text" name="title" value={formData.title} onChange={handleInputChange} placeholder="e.g. Pragati Scholarship" className="w-full px-5 py-3.5 bg-zinc-900 border border-zinc-800 rounded-xl focus:border-green-500 outline-none text-white transition-all" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-zinc-500 uppercase tracking-wider ml-1">Provider/Organization *</label>
                      <input required type="text" name="provider" value={formData.provider} onChange={handleInputChange} placeholder="e.g. AICTE, MahaDBT" className="w-full px-5 py-3.5 bg-zinc-900 border border-zinc-800 rounded-xl focus:border-green-500 outline-none text-white transition-all" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-zinc-500 uppercase tracking-wider ml-1">Reward Amount *</label>
                      <input required type="text" name="amount" value={formData.amount} onChange={handleInputChange} placeholder="e.g. ₹50,000/year or 100% Tuition" className="w-full px-5 py-3.5 bg-zinc-900 border border-zinc-800 rounded-xl focus:border-green-500 outline-none text-white transition-all" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-zinc-500 uppercase tracking-wider ml-1">Application Deadline *</label>
                      <input required type="date" name="deadline" value={formData.deadline} onChange={handleInputChange} className="w-full px-5 py-3.5 bg-zinc-900 border border-zinc-800 rounded-xl focus:border-green-500 outline-none text-white transition-all" />
                    </div>
                  </div>

                  {/* Multi-Select Eligibility Arrays */}
                  <div className="bg-zinc-900/50 p-6 rounded-2xl border border-zinc-800 space-y-6">
                    <h3 className="text-lg font-bold text-white border-b border-zinc-800 pb-2">Eligibility Criteria</h3>
                    
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-zinc-500 uppercase ml-1">Target Years</label>
                      <div className="flex flex-wrap gap-2">
                        {YEARS.map(item => (
                          <div key={item} onClick={() => toggleArrayItem('targetYears', item)} className={`px-4 py-2 rounded-lg text-sm font-bold cursor-pointer border transition-all ${formData.targetYears.includes(item) ? 'bg-green-600 border-green-500 text-white' : 'bg-black border-zinc-700 text-zinc-400 hover:border-zinc-500'}`}>{item}</div>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-xs font-bold text-zinc-500 uppercase ml-1">Target Courses</label>
                      <div className="flex flex-wrap gap-2">
                        {COURSES.map(item => (
                          <div key={item} onClick={() => toggleArrayItem('targetCourses', item)} className={`px-4 py-2 rounded-lg text-sm font-bold cursor-pointer border transition-all ${formData.targetCourses.includes(item) ? 'bg-green-600 border-green-500 text-white' : 'bg-black border-zinc-700 text-zinc-400 hover:border-zinc-500'}`}>{item}</div>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-xs font-bold text-zinc-500 uppercase ml-1">Target Categories</label>
                      <div className="flex flex-wrap gap-2">
                        {CATEGORIES.map(item => (
                          <div key={item} onClick={() => toggleArrayItem('targetCategories', item)} className={`px-4 py-2 rounded-lg text-sm font-bold cursor-pointer border transition-all ${formData.targetCategories.includes(item) ? 'bg-green-600 border-green-500 text-white' : 'bg-black border-zinc-700 text-zinc-400 hover:border-zinc-500'}`}>{item}</div>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-xs font-bold text-zinc-500 uppercase ml-1">Target Gender</label>
                      <select name="targetGender" value={formData.targetGender} onChange={handleInputChange} className="w-full px-5 py-3.5 bg-black border border-zinc-800 rounded-xl focus:border-green-500 outline-none text-white appearance-none cursor-pointer">
                        {GENDERS.map(g => <option key={g} value={g}>{g}</option>)}
                      </select>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-bold text-zinc-500 uppercase tracking-wider ml-1">Full Description / Rules *</label>
                    <textarea required rows="4" name="description" value={formData.description} onChange={handleInputChange} placeholder="Detailed eligibility, required documents, etc..." className="w-full px-5 py-3.5 bg-zinc-900 border border-zinc-800 rounded-xl focus:border-green-500 outline-none resize-none text-white transition-all" />
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-zinc-500 uppercase tracking-wider ml-1">Official Application Link *</label>
                      <input  type="url" name="applicationUrl" value={formData.applicationUrl} onChange={handleInputChange} placeholder="https://..." className="w-full px-5 py-3.5 bg-zinc-900 border border-zinc-800 rounded-xl focus:border-green-500 outline-none text-white transition-all" />
                    </div>

                    <div className="space-y-2">
                      <label className="text-xs font-bold text-zinc-500 uppercase tracking-wider ml-1">Upload Official Notice PDF {editState && "(Optional)"}</label>
                      <div className="border-2 border-dashed border-zinc-800 rounded-xl p-3 bg-zinc-900/50 flex flex-col items-center hover:border-green-500 transition-all relative">
                        <input type="file" accept=".pdf" onChange={e => setDocFile(e.target.files[0])} className="absolute inset-0 opacity-0 cursor-pointer" />
                        <FileText className="text-zinc-500 mb-1 group-hover:text-green-500" size={24} />
                        <p className="text-sm font-bold text-white">{docFile ? docFile.name : "Click to select file"}</p>
                      </div>
                    </div>
                  </div>

                </form>
              </div>

              <div className="px-8 py-5 border-t border-zinc-800 bg-zinc-900 shrink-0 flex justify-end gap-4 rounded-b-3xl">
                <button type="button" onClick={closeModal} className="px-6 py-2.5 font-bold text-zinc-400 hover:text-white transition-colors">Cancel</button>
                <button form="scholarship-form" type="submit" disabled={formLoading} className="px-8 py-2.5 bg-green-600 hover:bg-green-500 text-white rounded-xl font-bold flex items-center gap-2 transition-all disabled:opacity-50">
                  {formLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <UploadCloud className="w-5 h-5" />}
                  {editState ? "Save Changes" : "Post Scholarship"}
                </button>
              </div>

            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}