import { useState } from "react";
import { UploadCloud, FileText, CheckCircle, XCircle, Loader2, Link as LinkIcon } from "lucide-react";
import { motion } from "framer-motion";

const UploadMaterial = () => {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(null);
  const [error, setError] = useState(null);

  // 1. FIXED: Schema-aligned form state
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    course: "B.Tech", // Default to valid enum
    branch: "CSE",    // Default to valid enum
    subject: "",      // Added required field
    category: "notes", 
    fileType: "pdf", 
    author: "",
    year: new Date().getFullYear(),
    tags: "", 
  });

  const [file, setFile] = useState(null);

  // 2. FIXED: Strict predefined options matching Mongoose Enums
  const courses = ["B.Tech", "M.Tech", "B.Plan", "M.Plan", "Ph.D", "Other"];
  const branches = ["CSE", "IT", "EXTC", "EEE", "MECH", "CIVIL", "MANU", "INSTRU", "META", "AIML", "OTHER"];
  const categories = ["notes", "paper", "textbook", "assignment", "other"];
  const fileTypes = ["pdf", "image", "link", "document", "markdown"];

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError(null);
    setSuccess(null);
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setError(null);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      const submitData = new FormData();
      
      submitData.append("title", formData.title);
      submitData.append("description", formData.description);
      
      // 3. FIXED: Append new required fields
      submitData.append("course", formData.course);
      submitData.append("branch", formData.branch);
      submitData.append("subject", formData.subject);
      
      submitData.append("category", formData.category);
      submitData.append("fileType", formData.fileType);
      submitData.append("author", formData.author);
      submitData.append("year", formData.year);

      if (formData.tags) {
        const tagsArray = formData.tags.split(",").map(tag => tag.trim()).filter(Boolean);
        tagsArray.forEach(tag => submitData.append("tags", tag));
      }

      if (file) {
        submitData.append("materialFile", file);
      } else {
        throw new Error("Please select a file to upload.");
      }

      const response = await fetch("http://localhost:8080/api/materials/new", {
        method: "POST",
        credentials: "include", 
        body: submitData, 
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || data.error || "Failed to upload material.");
      }

      setSuccess("Material uploaded successfully!");
      
      // Reset form after successful upload
      setFormData({
        title: "", description: "", course: "B.Tech", branch: "CSE", subject: "", 
        category: "notes", fileType: "pdf", author: "", year: new Date().getFullYear(), tags: ""
      });
      setFile(null);
      document.getElementById("file-upload").value = ""; 

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-950 text-white pt-24 pb-12 px-4 sm:px-6 lg:px-8 flex justify-center">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-4xl w-full bg-gray-900 border border-gray-800 rounded-3xl shadow-2xl overflow-hidden"
      >
        <div className="px-8 py-6 border-b border-gray-800 bg-gray-900/50 flex items-center gap-4">
          <div className="p-3 bg-blue-600/20 rounded-xl">
            <UploadCloud className="w-8 h-8 text-blue-500" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">Upload Material</h1>
            <p className="text-gray-400 text-sm">Add new study resources to the library</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-8">
          
          {/* Status Messages */}
          {error && (
            <div className="p-4 bg-red-900/30 border border-red-500/50 rounded-xl flex items-center gap-3 text-red-200">
              <XCircle className="w-5 h-5 text-red-500 flex-shrink-0" />
              <p>{error}</p>
            </div>
          )}
          {success && (
            <div className="p-4 bg-green-900/30 border border-green-500/50 rounded-xl flex items-center gap-3 text-green-200">
              <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0" />
              <p>{success}</p>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Title */}
            <div className="col-span-1 md:col-span-2">
              <label className="block text-sm font-semibold text-gray-300 mb-2">Title *</label>
              <input 
                type="text" name="title" required value={formData.title} onChange={handleChange}
                className="w-full px-4 py-3 bg-gray-950 border border-gray-700 rounded-xl text-white focus:ring-2 focus:ring-blue-500 transition-all outline-none"
                placeholder="e.g. Data Structures and Algorithms Notes"
              />
            </div>

            {/* Course */}
            <div>
              <label className="block text-sm font-semibold text-gray-300 mb-2">Course *</label>
              <select 
                name="course" required value={formData.course} onChange={handleChange}
                className="w-full px-4 py-3 bg-gray-950 border border-gray-700 rounded-xl text-white focus:ring-2 focus:ring-blue-500 transition-all outline-none appearance-none cursor-pointer"
              >
                {courses.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>

            {/* Branch */}
            <div>
              <label className="block text-sm font-semibold text-gray-300 mb-2">Branch *</label>
              <select 
                name="branch" required value={formData.branch} onChange={handleChange}
                className="w-full px-4 py-3 bg-gray-950 border border-gray-700 rounded-xl text-white focus:ring-2 focus:ring-blue-500 transition-all outline-none appearance-none cursor-pointer"
              >
                {branches.map(b => <option key={b} value={b}>{b}</option>)}
              </select>
            </div>

            {/* Subject */}
            <div>
              <label className="block text-sm font-semibold text-gray-300 mb-2">Subject *</label>
              <input 
                type="text" name="subject" required value={formData.subject} onChange={handleChange}
                className="w-full px-4 py-3 bg-gray-950 border border-gray-700 rounded-xl text-white focus:ring-2 focus:ring-blue-500 transition-all outline-none"
                placeholder="e.g. Thermodynamics, DSA"
              />
            </div>

            {/* Category */}
            <div>
              <label className="block text-sm font-semibold text-gray-300 mb-2">Category *</label>
              <select 
                name="category" required value={formData.category} onChange={handleChange}
                className="w-full px-4 py-3 bg-gray-950 border border-gray-700 rounded-xl text-white focus:ring-2 focus:ring-blue-500 transition-all outline-none appearance-none cursor-pointer capitalize"
              >
                {categories.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>

            {/* File Type & Year */}
            <div>
              <label className="block text-sm font-semibold text-gray-300 mb-2">File Type *</label>
              <select 
                name="fileType" required value={formData.fileType} onChange={handleChange}
                className="w-full px-4 py-3 bg-gray-950 border border-gray-700 rounded-xl text-white focus:ring-2 focus:ring-blue-500 transition-all outline-none appearance-none cursor-pointer capitalize"
              >
                {fileTypes.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-300 mb-2">Academic Year</label>
              <input 
                type="number" name="year" value={formData.year} onChange={handleChange}
                className="w-full px-4 py-3 bg-gray-950 border border-gray-700 rounded-xl text-white focus:ring-2 focus:ring-blue-500 transition-all outline-none"
              />
            </div>

            {/* Author & Tags */}
            <div>
              <label className="block text-sm font-semibold text-gray-300 mb-2">Author / Professor Name</label>
              <input 
                type="text" name="author" value={formData.author} onChange={handleChange}
                className="w-full px-4 py-3 bg-gray-950 border border-gray-700 rounded-xl text-white focus:ring-2 focus:ring-blue-500 transition-all outline-none"
                placeholder="e.g. Prof. Alan Turing"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-300 mb-2">Tags</label>
              <input 
                type="text" name="tags" value={formData.tags} onChange={handleChange}
                className="w-full px-4 py-3 bg-gray-950 border border-gray-700 rounded-xl text-white focus:ring-2 focus:ring-blue-500 transition-all outline-none"
                placeholder="e.g. algorithms, theory"
              />
              <p className="text-xs text-gray-500 mt-1">Separate multiple tags with commas</p>
            </div>

            {/* Description */}
            <div className="col-span-1 md:col-span-2">
              <label className="block text-sm font-semibold text-gray-300 mb-2">Description</label>
              <textarea 
                name="description" rows="3" value={formData.description} onChange={handleChange}
                className="w-full px-4 py-3 bg-gray-950 border border-gray-700 rounded-xl text-white focus:ring-2 focus:ring-blue-500 transition-all outline-none resize-none"
                placeholder="Provide a brief summary of this material..."
              ></textarea>
            </div>

            {/* File Upload Area */}
            <div className="col-span-1 md:col-span-2 mt-2">
              <label className="block text-sm font-semibold text-gray-300 mb-2">Document Upload *</label>
              <div className="relative border-2 border-dashed border-gray-700 rounded-2xl hover:border-blue-500 transition-colors bg-gray-950 group">
                <input 
                  type="file" 
                  id="file-upload"
                  onChange={handleFileChange}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                />
                <div className="p-10 flex flex-col items-center justify-center text-center">
                  <div className="w-16 h-16 bg-gray-800 rounded-full flex items-center justify-center mb-4 group-hover:scale-110 group-hover:bg-blue-600/20 transition-all">
                    {file ? <FileText className="w-8 h-8 text-blue-500" /> : <LinkIcon className="w-8 h-8 text-gray-400 group-hover:text-blue-500" />}
                  </div>
                  {file ? (
                    <div>
                      <p className="text-white font-medium text-lg">{file.name}</p>
                      <p className="text-gray-500 text-sm mt-1">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                    </div>
                  ) : (
                    <div>
                      <p className="text-white font-medium text-lg">Click to browse or drag file here</p>
                      <p className="text-gray-500 text-sm mt-1">Supports PDF, DOCX, JPG, PNG (Max 10MB)</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Submit Button */}
          <div className="pt-6 border-t border-gray-800 flex justify-end">
            <button 
              type="submit" 
              disabled={loading}
              className="flex items-center gap-2 px-8 py-3 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-500 transition-colors disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" /> Uploading...
                </>
              ) : (
                <>
                  <UploadCloud className="w-5 h-5" /> Submit Material
                </>
              )}
            </button>
          </div>

        </form>
      </motion.div>
    </div>
  );
};

export default UploadMaterial;