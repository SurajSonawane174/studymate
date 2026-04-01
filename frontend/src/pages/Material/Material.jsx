import { useState, useEffect } from "react";
import { Search, Download, XCircle, Filter, Loader2, Eye, ThumbsUp, Book, FileText, Calendar, User as UserIcon, Tag, Bookmark } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { TextHoverEffect } from "../../components/Texthover"; // Ensure path is correct

// --- Custom Debounce Hook ---
const useDebounce = (value, delay) => {
  const [debouncedValue, setDebouncedValue] = useState(value);
  useEffect(() => {
    const handler = setTimeout(() => { setDebouncedValue(value); }, delay);
    return () => { clearTimeout(handler); };
  }, [value, delay]);
  return debouncedValue;
};

const BACKEND_URL = "http://localhost:8080";

// --- URL Helper Functions (For Supabase) ---
const getPreviewUrl = (url) => {
  if (!url) return "#";
  return url; 
};

const getDownloadUrl = (url) => {
  if (!url) return "#";
  if (url.includes('supabase.co') && !url.includes('?')) {
    return `${url}?download=`;
  }
  return url;
};


// --- Material Details Modal Component ---
const MaterialModal = ({ baseMaterial, onClose, onUpdateLocalGrid }) => {
  const materialId = baseMaterial._id; // Extract ID from the passed object
  
  const [material, setMaterial] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isUpvoting, setIsUpvoting] = useState(false);
  const [isBookmarking, setIsBookmarking] = useState(false);

  useEffect(() => {
    if (!materialId) return;
    const fetchDetails = async () => {
      setLoading(true);
      try {
        const response = await fetch(`${BACKEND_URL}/api/materials/${materialId}`, {
          credentials: "include"
        });
        if (!response.ok) throw new Error("Failed to fetch material details");
        const data = await response.json();
        
        // Merge fresh data with the color flags from the grid!
        setMaterial({
          ...data,
          isBookmarked: baseMaterial.isBookmarked,
          isUpvoted: baseMaterial.isUpvoted
        });
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchDetails();
  }, [materialId, baseMaterial]);
  
  const handleUpvote = async () => {
    setIsUpvoting(true);
    try {
      const response = await fetch(`${BACKEND_URL}/api/materials/${materialId}/upvote`, {
        method: "POST",
        credentials: "include"
      });
      if (response.status === 401) return alert("Please log in to upvote materials.");
      if (response.ok) {
        const data = await response.json();
        setMaterial(prev => ({ ...prev, upvoteCount: data.upvoteCount, isUpvoted: data.isUpvoted }));
        onUpdateLocalGrid(materialId, { upvoteCount: data.upvoteCount, isUpvoted: data.isUpvoted });
      }
    } catch (err) {
      console.error("Upvote failed", err);
    } finally {
      setIsUpvoting(false);
    }
  };

  const handleBookmark = async () => {
    setIsBookmarking(true);
    try {
      const response = await fetch(`${BACKEND_URL}/api/materials/${materialId}/bookmark`, {
        method: "POST",
        credentials: "include"
      });
      if (response.status === 401) return alert("Please log in to bookmark materials.");
      if (response.ok) {
        const data = await response.json();
        setMaterial(prev => ({ ...prev, isBookmarked: data.isBookmarked }));
        onUpdateLocalGrid(materialId, { isBookmarked: data.isBookmarked });
      }
    } catch (err) {
      console.error("Bookmark failed", err);
    } finally {
      setIsBookmarking(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.95, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.95, y: 20 }}
        className="bg-gray-900 border border-gray-800 rounded-2xl shadow-[0_0_40px_rgba(59,130,246,0.1)] w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {loading ? (
          <div className="flex-1 flex items-center justify-center p-20">
            <Loader2 className="w-10 h-10 animate-spin text-blue-500" />
          </div>
        ) : error ? (
          <div className="flex-1 flex flex-col items-center justify-center p-12 text-center">
            <XCircle className="w-12 h-12 text-red-500 mb-4" />
            <h2 className="text-xl font-bold text-white mb-2">Error Loading Details</h2>
            <p className="text-gray-400">{error}</p>
          </div>
        ) : material && (
          <>
            {/* Header */}
            <div className="p-6 border-b border-gray-800 flex justify-between items-start bg-gray-900/80">
              <div className="pr-4">
                <div className="flex items-center gap-3 mb-2">
                  <span className="px-3 py-1 text-xs font-semibold bg-blue-500/20 text-blue-400 rounded-full uppercase tracking-wider border border-blue-500/30">
                    {material.category}
                  </span>
                  <span className="px-3 py-1 text-xs font-semibold bg-purple-500/20 text-purple-400 rounded-full uppercase tracking-wider border border-purple-500/30">
                    {material.fileType}
                  </span>
                </div>
                <h2 className="text-2xl font-bold text-white leading-tight">{material.title}</h2>
              </div>
              
              <div className="flex items-center gap-2">
                <button 
                  onClick={handleBookmark}
                  disabled={isBookmarking}
                  className={`p-2 rounded-full transition-colors border ${
                    material.isBookmarked 
                      ? 'bg-yellow-500/20 border-yellow-500/50 text-yellow-500' 
                      : 'bg-gray-800 border-gray-700 text-gray-400 hover:text-yellow-500 hover:border-yellow-500/50'
                  }`}
                  title="Bookmark Material"
                >
                  <Bookmark className={`w-6 h-6 ${material.isBookmarked ? 'fill-current' : ''}`} />
                </button>
                <button onClick={onClose} className="p-2 bg-gray-800 border border-gray-700 rounded-full hover:bg-red-500/20 hover:text-red-400 transition-colors group">
                  <XCircle className="w-6 h-6 text-gray-400 group-hover:text-red-400 transition-colors" />
                </button>
              </div>
            </div>

            {/* Body */}
            <div className="p-6 overflow-y-auto space-y-6 flex-1 custom-scrollbar">
              <p className="text-gray-300 leading-relaxed text-lg">
                {material.description || "No description provided."}
              </p>

              <div className="grid grid-cols-2 gap-4">
                <div className="flex items-center gap-3 bg-gray-950 p-4 rounded-xl border border-gray-800 hover:border-blue-500/30 transition-colors">
                  <Book className="w-6 h-6 text-blue-500" />
                  <div>
                    <p className="text-xs text-gray-500 uppercase font-bold tracking-wider">Branch</p>
                    <p className="font-medium text-gray-200">{material.branch || "N/A"}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 bg-gray-950 p-4 rounded-xl border border-gray-800 hover:border-blue-500/30 transition-colors">
                  <Tag className="w-6 h-6 text-blue-500" />
                  <div>
                    <p className="text-xs text-gray-500 uppercase font-bold tracking-wider">Subject</p>
                    <p className="font-medium text-gray-200 capitalize">{material.subject || "N/A"}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 bg-gray-950 p-4 rounded-xl border border-gray-800 hover:border-blue-500/30 transition-colors">
                  <Calendar className="w-6 h-6 text-blue-500" />
                  <div>
                    <p className="text-xs text-gray-500 uppercase font-bold tracking-wider">Year</p>
                    <p className="font-medium text-gray-200">{material.year || "N/A"}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 bg-gray-950 p-4 rounded-xl border border-gray-800 hover:border-blue-500/30 transition-colors">
                  <UserIcon className="w-6 h-6 text-blue-500" />
                  <div>
                    <p className="text-xs text-gray-500 uppercase font-bold tracking-wider">Author</p>
                    <p className="font-medium text-gray-200">{material.author || "Unknown"}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Footer Actions */}
            <div className="p-6 border-t border-gray-800 bg-gray-900 flex items-center gap-4">
              <button 
                onClick={handleUpvote} 
                disabled={isUpvoting}
                className={`flex items-center gap-2 px-6 py-3 rounded-xl font-bold transition-all duration-300 shadow-lg ${
                  material.isUpvoted 
                    ? "bg-blue-600 text-white shadow-blue-500/30 border border-blue-400" 
                    : "bg-gray-800 text-gray-300 border border-gray-700 hover:bg-gray-700 hover:border-gray-500"
                }`}
              >
                <ThumbsUp className={`w-5 h-5 ${isUpvoting ? 'animate-bounce' : ''} ${material.isUpvoted ? 'fill-current' : ''}`} />
                {material.upvoteCount || 0}
              </button>
              
              <a 
                href={getPreviewUrl(material.fileUrl)} 
                target="_blank" 
                rel="noopener noreferrer" 
                className="flex-1 bg-blue-600/10 border border-blue-500/50 text-blue-400 px-4 py-3 rounded-xl flex items-center justify-center gap-2 hover:bg-blue-600 hover:text-white transition-all font-bold"
              >
                <Eye className="w-5 h-5" /> Preview
              </a>
              
              <a 
                href={getDownloadUrl(material.fileUrl)} 
                download 
                className="flex-1 bg-white text-black px-4 py-3 rounded-xl flex items-center justify-center gap-2 hover:bg-blue-50 hover:text-blue-600 transition-all font-bold shadow-lg shadow-white/5"
              >
                <Download className="w-5 h-5" /> Download
              </a>
            </div>
          </>
        )}
      </motion.div>
    </motion.div>
  );
};


// --- Main Page Component ---
export default function Materials() {
  const [materials, setMaterials] = useState([]);
  const [apiLoading, setApiLoading] = useState(true);
  const [apiError, setApiError] = useState(null);
  const [search, setSearch] = useState("");
  
  // CHANGED: Use full object instead of ID
  const [selectedMaterial, setSelectedMaterial] = useState(null);

  // Filters
  const [activeCategory, setActiveCategory] = useState("All");
  const [filterCourse, setFilterCourse] = useState([]);
  const [filterBranch, setFilterBranch] = useState([]);
  const [filterYear, setFilterYear] = useState([]);
  const [filterSubject, setFilterSubject] = useState([]); 
  const [showBookmarks, setShowBookmarks] = useState(false); // New Bookmark Toggle State

  const [metadata, setMetadata] = useState({
    courses: [],
    branches: [],
    subjects: [],
    years: [],
    categories: []
  });

  const debouncedSearch = useDebounce(search, 500);

  // 1. Fetch Metadata
  useEffect(() => {
    const fetchMetadata = async () => {
      try {
        const response = await fetch(`${BACKEND_URL}/api/materials/filters/metadata`, {
          credentials: 'include'
        });
        if (response.ok) {
          const data = await response.json();
          setMetadata({
            courses: data.courses || [],
            branches: data.branches || [],
            subjects: data.allSubjects || data.subjects || [],
            years: data.years || [],
            categories: data.categories || []
          });
        }
      } catch (err) {
        console.error("Failed to load filter metadata", err);
      }
    };
    fetchMetadata();
  }, []);

  // 2. Fetch Materials
  useEffect(() => {
    const fetchMaterials = async () => {
      setApiLoading(true);
      const params = new URLSearchParams();
      if (debouncedSearch) params.append('search', debouncedSearch);
      if (activeCategory !== 'All') params.append('category', activeCategory);
      
      if (filterCourse.length > 0) params.append('course', filterCourse.join(','));
      if (filterBranch.length > 0) params.append('branch', filterBranch.join(','));
      if (filterYear.length > 0) params.append('year', filterYear.join(','));
      if (filterSubject.length > 0) params.append('subject', filterSubject.join(','));
      
      // Append bookmark parameter if toggle is active
      if (showBookmarks) params.append('bookmarked', 'true');
      
      try {
        const response = await fetch(`${BACKEND_URL}/api/materials?${params.toString()}`, {
          credentials: "include"
        });
        if (!response.ok) throw new Error("Failed to fetch materials");
        const data = await response.json();
        setMaterials(data);
        setApiError(null);
      } catch (err) {
        setApiError(err.message);
        setMaterials([]);
      } finally {
        setApiLoading(false);
      }
    };
    fetchMaterials();
  }, [debouncedSearch, activeCategory, filterCourse, filterBranch, filterYear, filterSubject, showBookmarks]);

  const handleCheckbox = (value, setFilter, filter) => {
    setFilter(filter.includes(value) ? filter.filter((v) => v !== value) : [...filter, value]);
  };

  const clearAllFilters = () => {
    setSearch(""); 
    setFilterCourse([]);
    setFilterBranch([]); 
    setFilterYear([]); 
    setFilterSubject([]); 
    setActiveCategory("All");
    setShowBookmarks(false);
  };

  // Sync Modal actions (like upvote/bookmark) back to the main grid seamlessly
  const updateLocalGrid = (id, updates) => {
    setMaterials(prev => prev.map(m => m._id === id ? { ...m, ...updates } : m));
    // Also update the currently selected material so the modal stays in sync instantly
    if (selectedMaterial && selectedMaterial._id === id) {
      setSelectedMaterial(prev => ({ ...prev, ...updates }));
    }
  };

  return (
    <div className="min-h-screen bg-gray-950 text-white font-sans selection:bg-blue-500/30">
      
      <AnimatePresence>
        {selectedMaterial && (
          <MaterialModal 
            baseMaterial={selectedMaterial} 
            onClose={() => setSelectedMaterial(null)} 
            onUpdateLocalGrid={updateLocalGrid} 
          />
        )}
      </AnimatePresence>

      <div className="pt-24 pb-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="mb-12"><TextHoverEffect text="LIBRARY" /></div>

        <div className="flex flex-col lg:flex-row gap-8">
          
          {/* --- LEFT SIDEBAR: FILTERS --- */}
          <div className="w-full lg:w-1/4 flex flex-col gap-6">
            <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 sticky top-28 shadow-xl max-h-[80vh] flex flex-col">
              
              <div className="flex items-center justify-between mb-6 pb-4 border-b border-gray-800 shrink-0">
                <div className="flex items-center gap-2">
                  <Filter className="w-5 h-5 text-blue-500" />
                  <h3 className="text-lg font-bold">Filters</h3>
                </div>
                {(filterCourse.length > 0 || filterBranch.length > 0 || filterYear.length > 0 || filterSubject.length > 0 || showBookmarks) && (
                  <button onClick={clearAllFilters} className="text-xs text-blue-400 hover:text-blue-300 transition-colors font-medium">
                    Clear All
                  </button>
                )}
              </div>

              <div className="overflow-y-auto custom-scrollbar flex-1 pr-2 space-y-8">
                
                {metadata.courses?.length > 0 && (
                  <div>
                    <h4 className="text-sm font-bold text-gray-500 uppercase tracking-widest mb-4">Course</h4>
                    <div className="space-y-3">
                      {metadata.courses.map((course) => (
                        <label key={course} className="flex items-center gap-3 cursor-pointer group">
                          <div className="relative flex items-center">
                            <input 
                              type="checkbox" 
                              checked={filterCourse.includes(course)} 
                              onChange={() => handleCheckbox(course, setFilterCourse, filterCourse)} 
                              className="peer sr-only" 
                            />
                            <div className="w-5 h-5 border-2 border-gray-700 rounded bg-gray-900 peer-checked:bg-blue-600 peer-checked:border-blue-500 peer-checked:shadow-[0_0_10px_rgba(59,130,246,0.5)] transition-all duration-200 flex items-center justify-center">
                              {filterCourse.includes(course) && <div className="w-2.5 h-2.5 bg-white rounded-sm"></div>}
                            </div>
                          </div>
                          <span className="text-gray-400 font-medium group-hover:text-blue-400 transition-colors">{course}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                )}
                
                {metadata.branches?.length > 0 && (
                  <div>
                    <h4 className="text-sm font-bold text-gray-500 uppercase tracking-widest mb-4">Branch</h4>
                    <div className="space-y-3">
                      {metadata.branches.map((branch) => (
                        <label key={branch} className="flex items-center gap-3 cursor-pointer group">
                          <div className="relative flex items-center">
                            <input 
                              type="checkbox" 
                              checked={filterBranch.includes(branch)} 
                              onChange={() => handleCheckbox(branch, setFilterBranch, filterBranch)} 
                              className="peer sr-only" 
                            />
                            <div className="w-5 h-5 border-2 border-gray-700 rounded bg-gray-900 peer-checked:bg-blue-600 peer-checked:border-blue-500 peer-checked:shadow-[0_0_10px_rgba(59,130,246,0.5)] transition-all duration-200 flex items-center justify-center">
                              {filterBranch.includes(branch) && <div className="w-2.5 h-2.5 bg-white rounded-sm"></div>}
                            </div>
                          </div>
                          <span className="text-gray-400 font-medium group-hover:text-blue-400 transition-colors">{branch}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                )}

                {metadata.subjects?.length > 0 && (
                  <div>
                    <h4 className="text-sm font-bold text-gray-500 uppercase tracking-widest mb-4">Subject</h4>
                    <div className="space-y-3">
                      {metadata.subjects.map((sub) => (
                        <label key={sub} className="flex items-center gap-3 cursor-pointer group">
                          <div className="relative flex items-center">
                            <input 
                              type="checkbox" 
                              checked={filterSubject.includes(sub)} 
                              onChange={() => handleCheckbox(sub, setFilterSubject, filterSubject)} 
                              className="peer sr-only" 
                            />
                            <div className="w-5 h-5 border-2 border-gray-700 rounded bg-gray-900 peer-checked:bg-blue-600 peer-checked:border-blue-500 peer-checked:shadow-[0_0_10px_rgba(59,130,246,0.5)] transition-all duration-200 flex items-center justify-center">
                              {filterSubject.includes(sub) && <div className="w-2.5 h-2.5 bg-white rounded-sm"></div>}
                            </div>
                          </div>
                          <span className="text-gray-400 font-medium group-hover:text-blue-400 transition-colors capitalize">{sub}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                )}

                {metadata.years?.length > 0 && (
                  <div>
                    <h4 className="text-sm font-bold text-gray-500 uppercase tracking-widest mb-4">Year</h4>
                    <div className="space-y-3">
                      {metadata.years.map((year) => (
                        <label key={year} className="flex items-center gap-3 cursor-pointer group">
                          <div className="relative flex items-center">
                            <input 
                              type="checkbox" 
                              checked={filterYear.includes(year.toString())} 
                              onChange={() => handleCheckbox(year.toString(), setFilterYear, filterYear)} 
                              className="peer sr-only" 
                            />
                            <div className="w-5 h-5 border-2 border-gray-700 rounded bg-gray-900 peer-checked:bg-blue-600 peer-checked:border-blue-500 peer-checked:shadow-[0_0_10px_rgba(59,130,246,0.5)] transition-all duration-200 flex items-center justify-center">
                              {filterYear.includes(year.toString()) && <div className="w-2.5 h-2.5 bg-white rounded-sm"></div>}
                            </div>
                          </div>
                          <span className="text-gray-400 font-medium group-hover:text-blue-400 transition-colors">{year}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                )}

              </div>
            </div>
          </div>

          {/* --- RIGHT SIDE: CONTENT --- */}
          <div className="w-full lg:w-3/4">
            
            <div className="relative mb-8 group">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <Search className="h-5 w-5 text-gray-500 group-focus-within:text-blue-500 transition-colors" />
              </div>
              <input 
                type="text" 
                className="block w-full pl-12 pr-10 py-4 bg-gray-900/50 backdrop-blur-sm border border-gray-800 rounded-2xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all shadow-lg" 
                placeholder="Search materials by title, branch, subject, or author..." 
                value={search} 
                onChange={(e) => setSearch(e.target.value)} 
              />
              {search && (
                <button onClick={() => setSearch("")} className="absolute inset-y-0 right-0 pr-4 flex items-center">
                  <XCircle className="h-5 w-5 text-gray-500 hover:text-white transition-colors" />
                </button>
              )}
            </div>

            <div className="flex overflow-x-auto hide-scrollbar gap-3 mb-8 pb-2 items-center">
              {/* Bookmark Toggle Tab */}
              <button 
                onClick={() => setShowBookmarks(!showBookmarks)}
                className={`flex items-center gap-2 whitespace-nowrap px-6 py-2.5 rounded-xl text-sm font-bold transition-all duration-300 ${
                  showBookmarks 
                    ? "bg-yellow-500/20 text-yellow-500 shadow-[0_0_15px_rgba(234,179,8,0.3)] border border-yellow-500/50" 
                    : "bg-gray-900 text-gray-400 hover:bg-gray-800 hover:text-yellow-500 border border-gray-800"
                }`}
              >
                <Bookmark className={`w-4 h-4 ${showBookmarks ? 'fill-current' : ''}`} />
                Saved
              </button>

              <div className="w-px h-8 bg-gray-800 mx-2"></div>

              {["All", ...(metadata.categories || [])].map((tab) => (
                <button 
                  key={tab} 
                  onClick={() => setActiveCategory(tab)} 
                  className={`whitespace-nowrap px-6 py-2.5 rounded-xl text-sm font-bold transition-all duration-300 ${
                    activeCategory === tab 
                      ? "bg-blue-600 text-white shadow-[0_0_15px_rgba(59,130,246,0.4)] border border-blue-400" 
                      : "bg-gray-900 text-gray-400 hover:bg-gray-800 hover:text-blue-400 border border-gray-800"
                  }`}
                >
                  <span className="capitalize">{tab === "All" ? "All Documents" : tab}</span>
                </button>
              ))}
            </div>

            {apiLoading ? (
              <div className="flex flex-col justify-center items-center py-20">
                <Loader2 className="w-12 h-12 animate-spin text-blue-500 mb-4" />
                <p className="text-gray-400 font-medium">Fetching materials...</p>
              </div>
            ) : apiError ? (
              <div className="bg-red-900/10 border border-red-500/30 rounded-2xl p-10 text-center">
                <XCircle className="w-12 h-12 mx-auto text-red-500 mb-4" />
                <h3 className="text-xl font-bold text-white mb-2">Failed to load</h3>
                <p className="text-red-400">{apiError}</p>
              </div>
            ) : materials.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-2 gap-6">
                {materials.map((file) => (
                  <motion.div 
                    key={file._id} 
                    initial={{ opacity: 0, y: 10 }} 
                    animate={{ opacity: 1, y: 0 }} 
                    className="group bg-gray-900/50 backdrop-blur-sm border border-gray-800 hover:border-blue-500/50 hover:shadow-[0_0_20px_rgba(59,130,246,0.15)] rounded-2xl p-6 flex flex-col justify-between transition-all duration-300 cursor-pointer"
                    onClick={() => setSelectedMaterial(file)}
                  >
                    <div>
                      <div className="flex justify-between items-start mb-4">
                        <span className="px-3 py-1 text-xs font-bold bg-blue-500/10 text-blue-400 rounded-lg uppercase tracking-wider border border-blue-500/20">
                          {file.category}
                        </span>
                        
                        <div className="flex items-center gap-2">
                          {file.isBookmarked && (
                            <Bookmark className="w-4 h-4 text-yellow-500 fill-current" title="Saved Material" />
                          )}
                          <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-bold border transition-colors ${file.isUpvoted ? 'bg-blue-600/20 border-blue-500/30 text-blue-400' : 'bg-gray-950 border-gray-800 text-gray-400'}`}>
                            <ThumbsUp className={`w-3.5 h-3.5 ${file.isUpvoted ? 'fill-current' : ''}`} /> {file.upvoteCount || 0}
                          </div>
                        </div>
                      </div>
                      
                      <h3 className="text-xl font-bold text-white mb-2 group-hover:text-blue-400 transition-colors line-clamp-2">
                        {file.title}
                      </h3>
                      
                      <p className="text-sm text-gray-400 line-clamp-2 mb-4 leading-relaxed">
                        {file.description || "Click to view more details about this material."}
                      </p>
                    </div>

                    <div className="pt-4 border-t border-gray-800/50 flex items-center justify-between mt-2">
                      <div className="flex flex-col gap-1 text-sm">
                        <div className="flex items-center gap-2 text-gray-400">
                          <Book className="w-4 h-4 text-blue-500" />
                          <span className="font-medium">{file.course} • {file.branch}</span>
                        </div>
                        {file.subject && (
                          <div className="flex items-center gap-2 text-gray-500">
                            <Tag className="w-4 h-4 text-gray-600" />
                            <span className="capitalize text-xs">{file.subject}</span>
                          </div>
                        )}
                      </div>
                      
                      <a 
                        href={getDownloadUrl(file.fileUrl)} 
                        download 
                        target="_blank" 
                        rel="noopener noreferrer" 
                        onClick={(e) => e.stopPropagation()} 
                        className="p-2.5 bg-gray-800 hover:bg-blue-600 rounded-xl text-gray-400 hover:text-white hover:shadow-[0_0_15px_rgba(59,130,246,0.5)] transition-all duration-300"
                        title="Download Document"
                      >
                        <Download className="w-5 h-5" />
                      </a>
                    </div>
                  </motion.div>
                ))}
              </div>
            ) : (
              <div className="bg-gray-900/50 border border-gray-800 rounded-2xl p-16 text-center shadow-inner">
                <div className="w-20 h-20 bg-gray-800/50 rounded-full flex items-center justify-center mx-auto mb-6">
                  {showBookmarks ? <Bookmark className="w-10 h-10 text-gray-500" /> : <FileText className="w-10 h-10 text-gray-500" />}
                </div>
                <h3 className="text-2xl font-bold text-white mb-2">No Materials Found</h3>
                <p className="text-gray-400 max-w-md mx-auto">
                  {showBookmarks ? "You haven't saved any materials matching these filters." : "We couldn't find any study materials matching your current filters."}
                </p>
                <button 
                  onClick={clearAllFilters}
                  className="mt-8 px-8 py-3 bg-blue-600/10 text-blue-400 border border-blue-500/30 font-bold rounded-xl hover:bg-blue-600 hover:text-white transition-all shadow-lg hover:shadow-blue-500/25"
                >
                  Clear all filters
                </button>
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}