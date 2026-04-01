import { useState, useEffect } from "react";
import { Search, Download, XCircle, Filter, Loader2, Eye } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { TextHoverEffect } from "./Texthover"; // Assuming this is a custom component you have

// A custom hook for debouncing to prevent excessive API calls on every keystroke
const useDebounce = (value, delay) => {
  const [debouncedValue, setDebouncedValue] = useState(value);
  useEffect(() => {
    const handler = setTimeout(() => { setDebouncedValue(value); }, delay);
    return () => { clearTimeout(handler); };
  }, [value, delay]);
  return debouncedValue;
};

// --- Modal Component to display material details ---
const MaterialModal = ({ materialId, onClose }) => {
  const [material, setMaterial] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch details for the specific material when the modal opens
  useEffect(() => {
    if (!materialId) return;

    const fetchDetails = async () => {
      setLoading(true);
      try {
        const response = await fetch(`/api/materials/${materialId}`);
        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.message || `HTTP error! Status: ${response.status}`);
        }
        const data = await response.json();
        setMaterial(data);
        setError(null);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchDetails();
  }, [materialId]);

  // Function to render details neatly, skipping internal fields
  const renderDetails = () => {
    if (!material) return null;
    return Object.entries(material)
      .filter(([key]) => !['_id', '__v', 'link'].includes(key))
      .map(([key, value]) => (
        <div key={key} className="py-3 border-b border-gray-700">
          <strong className="capitalize text-gray-400">{key.replace(/([A-Z])/g, ' $1')}: </strong>
          <span className="text-white">{value.toString()}</span>  
        </div>
      ));
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, y: -20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.9, y: -20 }}
        className="bg-gray-800 rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()} // Prevent closing when clicking inside
      >
        {loading ? (
          <div className="flex-1 flex items-center justify-center">
            <Loader2 className="w-12 h-12 animate-spin text-blue-500" />
          </div>
        ) : error ? (
          <div className="flex-1 flex flex-col items-center justify-center p-6">
            <XCircle className="w-12 h-12 text-red-500 mb-4" />
            <h2 className="text-xl text-white">Failed to load details</h2>
            <p className="text-red-400">{error}</p>
          </div>
        ) : material && (
          <>
            <div className="p-6 border-b border-gray-700 flex justify-between items-center">
              <h2 className="text-2xl font-bold text-white">{material.title}</h2>
              <XCircle className="w-8 h-8 text-gray-400 hover:text-white cursor-pointer" onClick={onClose} />
            </div>
            <div className="p-6 overflow-y-auto">
              {renderDetails()}
            </div>
            <div className="p-6 mt-auto border-t border-gray-700 flex items-center gap-4">
              <a href={material.link} target="_blank" rel="noopener noreferrer" className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center justify-center gap-2 hover:bg-blue-700 transition-colors">
                <Eye /> Preview
              </a>
              <a href={material.link} download className="flex-1 bg-green-600 text-white px-4 py-2 rounded-lg flex items-center justify-center gap-2 hover:bg-green-700 transition-colors">
                <Download /> Download
              </a>
            </div>
          </>
        )}
      </motion.div>
    </motion.div>
  );
};


export default function AdvancedFilter() {
  // --- State ---
  const [materials, setMaterials] = useState([]);
  const [apiLoading, setApiLoading] = useState(true);
  const [apiError, setApiError] = useState(null);
  const [search, setSearch] = useState("");
  const [filterYear, setFilterYear] = useState([]);
  const [filterPaperYear, setFilterPaperYear] = useState([]);
  const [filterBranch, setFilterBranch] = useState([]);
  const [activeTab, setActiveTab] = useState("All");
  const [selectedMaterialId, setSelectedMaterialId] = useState(null); // For the modal

  const debouncedSearch = useDebounce(search, 500);

  // --- Filter Options ---
  const studentYears = ["1st", "2nd", "3rd", "4th"];
  const paperYears = ["2024", "2023", "2022", "2021", "2020"];
  const uniqueBranches = ["CSE", "ECE", "IT", "ME", "CE", "EE"];

  // --- Main Data Fetching Effect ---
  useEffect(() => {
    const fetchMaterials = async () => {
      setApiLoading(true);
      const params = new URLSearchParams();
      if (debouncedSearch) params.append('search', debouncedSearch);
      if (filterYear.length > 0) params.append('year', filterYear.join(','));
      if (filterPaperYear.length > 0) params.append('paperYear', filterPaperYear.join(','));
      if (filterBranch.length > 0) params.append('branch', filterBranch.join(','));
      if (activeTab !== 'All') params.append('material', activeTab);
      
      try {
        const response = await fetch(`/api/materials?${params.toString()}`);
        if (!response.ok) throw new Error(`HTTP error! Status: ${response.status}`);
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
  }, [debouncedSearch, filterYear, filterPaperYear, filterBranch, activeTab]);

  // --- Handlers ---
  const handleCheckbox = (value, setFilter, filter) => {
    setFilter(filter.includes(value) ? filter.filter((v) => v !== value) : [...filter, value]);
  };

  // --- Render Logic ---
  return (
    <>
      <AnimatePresence>
        {selectedMaterialId && (
          <MaterialModal 
            materialId={selectedMaterialId} 
            onClose={() => setSelectedMaterialId(null)}
          />
        )}
      </AnimatePresence>

      <div className="flex flex-col items-center justify-center bg-black p-6 sm:p-10 rounded-2xl overflow-x-hidden">
        <TextHoverEffect text="LIBRARY" />
        <div className="flex flex-col md:flex-row gap-4 p-6 bg-gradient-to-br from-gray-900 to-gray-800 text-white min-h-screen transition-all mx-auto relative mt-16 w-full max-w-7xl">
          {/* Main Section */}
          <div className="flex-1">
            {/* Search and Tabs... */}
            <div className="relative mb-6">
              <div className="flex items-center bg-gray-900 rounded px-3 py-2 shadow-lg border border-gray-700">
                <input className="w-full p-2 bg-transparent text-white rounded border-none focus:outline-none" placeholder="Search by title, subject..." value={search} onChange={(e) => setSearch(e.target.value)} />
                {search && <XCircle className="w-6 h-6 text-gray-400 ml-2 hover:text-red-500 cursor-pointer" onClick={() => setSearch("")} />}
                <Search className="w-6 h-6 text-gray-400 ml-2" />
              </div>
            </div>
            <div className="flex space-x-4 mb-6">
              {["All", "Notes", "Papers", "Book"].map((tab) => (
                <motion.button key={tab} className={`px-5 py-2 rounded text-sm font-semibold ${activeTab === tab ? "bg-blue-600 text-white" : "bg-gray-700 hover:bg-gray-600"} transition-colors`} onClick={() => setActiveTab(tab)} whileHover={{ scale: 1.05 }}>
                  {tab}
                </motion.button>
              ))}
            </div>

            {/* Results List */}
            {apiLoading ? (
              <div className="flex justify-center items-center mt-10"><Loader2 className="w-8 h-8 animate-spin text-blue-400" /></div>
            ) : apiError ? (
              <div className="text-center text-red-400 mt-10"><XCircle className="w-10 h-10 mx-auto text-red-500" /><p>Error: {apiError}</p></div>
            ) : materials.length > 0 ? (
              materials.map((file) => (
                <motion.div key={file._id} className="p-4 bg-gray-800 rounded mb-3 flex justify-between items-center shadow" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
                  <span className="text-md cursor-pointer hover:text-blue-400" onClick={() => setSelectedMaterialId(file._id)}>
                    {file.title} ({file.studentYear} - {file.branch})
                  </span>
                  <a href={file.link} download target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:scale-110 transition-transform">
                    <Download className="w-6 h-6 cursor-pointer" />
                  </a>
                </motion.div>
              ))
            ) : (
              <div className="text-center text-gray-400 mt-10"><Filter className="w-10 h-10 mx-auto text-gray-500" /><p>No results match your criteria.</p></div>
            )}
          </div>

          {/* Filters Section */}
          <div className="w-full md:w-1/4 border-l border-gray-700 p-6 bg-gray-900 rounded-lg">
            <h3 className="font-bold text-lg mb-4">Filter by Category</h3>
            <h4 className="font-bold mb-3">Student Year</h4>
            {studentYears.map((year) => (
              <label key={year} className="flex items-center gap-2 mb-3">
                <input type="checkbox" checked={filterYear.includes(year)} onChange={() => handleCheckbox(year, setFilterYear, filterYear)} className="cursor-pointer" />
                <span>{year}</span>
              </label>
            ))}
            <h4 className="font-bold mt-6 mb-3">Paper Year</h4>
            {paperYears.map((year) => (
              <label key={year} className="flex items-center gap-2 mb-3">
                <input type="checkbox" checked={filterPaperYear.includes(year)} onChange={() => handleCheckbox(year, setFilterPaperYear, filterPaperYear)} className="cursor-pointer" />
                <span>{year}</span>
              </label>
            ))}
            <h4 className="font-bold mt-6 mb-3">Branch</h4>
            {uniqueBranches.map((branch) => (
              <label key={branch} className="flex items-center gap-2 mb-3">
                <input type="checkbox" checked={filterBranch.includes(branch)} onChange={() => handleCheckbox(branch, setFilterBranch, filterBranch)} className="cursor-pointer" />
                <span>{branch}</span>
              </label>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
