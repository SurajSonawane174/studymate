import React, { useState } from "react";
import { useParams } from "react-router-dom";
import { UploadCloud, FileText, Loader2, Award, CheckCircle } from "lucide-react";

const BACKEND_URL = "http://localhost:8080";

export default function StudentStorySubmit() {
  const { token } = useParams(); // Get the token from the URL
  
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState(null);

  const initialFormState = { 
    studentName: "", title: "", company: "", type: "Placement", 
    course: "B.Tech", branch: "CSE", batch: "", description: "" 
  };
  const [formData, setFormData] = useState(initialFormState);
  const [logoFile, setLogoFile] = useState(null);
  const [pdfFile, setPdfFile] = useState(null);

  const handleInputChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const submitData = new FormData();
      Object.keys(formData).forEach(key => submitData.append(key, formData[key]));
      
      if (logoFile) submitData.append('companyLogo', logoFile);
      if (pdfFile) submitData.append('experiencePdf', pdfFile);

      // Hit the specific token submission route!
      const response = await fetch(`${BACKEND_URL}/api/careers/submit/${token}`, { 
        method: "POST", 
        credentials: "include", 
        body: submitData 
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to submit experience");
      }

      setSuccess(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen bg-black flex flex-col items-center justify-center p-4">
        <div className="bg-zinc-900 border border-green-500/30 p-8 rounded-3xl max-w-md w-full text-center shadow-2xl shadow-green-500/10">
          <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-white mb-2">Thank You!</h2>
          <p className="text-zinc-400">Your interview experience has been successfully submitted and added to the college portal.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white pt-20 pb-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        
        <div className="text-center mb-10">
          <h1 className="text-3xl md:text-5xl font-bold bg-clip-text text-transparent bg-gradient-to-b from-blue-400 to-blue-700 mb-4">
            Share Your Journey
          </h1>
          <p className="text-zinc-400">Help juniors prepare by sharing your placement or internship experience.</p>
        </div>

        {error && (
          <div className="mb-8 p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-center">
            <p className="text-red-400 font-bold">{error}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="bg-zinc-950 border border-zinc-800 rounded-3xl p-6 md:p-10 shadow-2xl space-y-8">
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-xs font-bold text-zinc-500 uppercase ml-1">Your Full Name *</label>
              <input required type="text" name="studentName" value={formData.studentName} onChange={handleInputChange} className="w-full px-5 py-3.5 bg-zinc-900 border border-zinc-800 rounded-xl focus:border-blue-500 outline-none transition-all" />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-zinc-500 uppercase ml-1">Role/Title *</label>
              <input required type="text" name="title" placeholder="e.g. SDE Intern" value={formData.title} onChange={handleInputChange} className="w-full px-5 py-3.5 bg-zinc-900 border border-zinc-800 rounded-xl focus:border-blue-500 outline-none transition-all" />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-zinc-500 uppercase ml-1">Company Name *</label>
              <input required type="text" name="company" placeholder="e.g. Amazon" value={formData.company} onChange={handleInputChange} className="w-full px-5 py-3.5 bg-zinc-900 border border-zinc-800 rounded-xl focus:border-blue-500 outline-none transition-all" />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-zinc-500 uppercase ml-1">Batch Year *</label>
              <input required type="text" name="batch" placeholder="e.g. 2025" value={formData.batch} onChange={handleInputChange} className="w-full px-5 py-3.5 bg-zinc-900 border border-zinc-800 rounded-xl focus:border-blue-500 outline-none transition-all" />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-2">
              <label className="text-xs font-bold text-zinc-500 uppercase ml-1">Course *</label>
              <select name="course" value={formData.course} onChange={handleInputChange} className="w-full px-5 py-3.5 bg-zinc-900 border border-zinc-800 rounded-xl focus:border-blue-500 outline-none appearance-none">
                <option>B.Tech</option><option>M.Tech</option><option>BCA</option><option>MCA</option><option>B.Sc</option><option>M.Sc</option><option>Other</option>
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-zinc-500 uppercase ml-1">Branch *</label>
              <select name="branch" value={formData.branch} onChange={handleInputChange} className="w-full px-5 py-3.5 bg-zinc-900 border border-zinc-800 rounded-xl focus:border-blue-500 outline-none appearance-none">
                <option>CSE</option><option>IT</option><option>AI/DS</option><option>ECE</option><option>EE</option><option>ME</option><option>CE</option><option>Other</option>
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-zinc-500 uppercase ml-1">Type *</label>
              <select name="type" value={formData.type} onChange={handleInputChange} className="w-full px-5 py-3.5 bg-zinc-900 border border-zinc-800 rounded-xl focus:border-blue-500 outline-none appearance-none">
                <option>Placement</option><option>Internship</option>
              </select>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-zinc-500 uppercase ml-1">Short Highlight Quote *</label>
            <textarea required rows="3" name="description" value={formData.description} onChange={handleInputChange} placeholder="Summarize your best advice or a key highlight from the interview..." className="w-full px-5 py-3.5 bg-zinc-900 border border-zinc-800 rounded-xl focus:border-blue-500 outline-none resize-none transition-all" />
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="border-2 border-dashed border-zinc-800 rounded-2xl p-6 bg-zinc-900/50 flex flex-col items-center hover:border-blue-500 transition-all relative">
              <input type="file" accept="image/*" onChange={e => setLogoFile(e.target.files[0])} className="absolute inset-0 opacity-0 cursor-pointer" required />
              <UploadCloud className="text-zinc-500 mb-2" size={28} />
              <p className="text-sm font-bold text-center">{logoFile ? logoFile.name : "Upload Company Logo *"}</p>
            </div>
            
            <div className="border-2 border-dashed border-zinc-800 rounded-2xl p-6 bg-zinc-900/50 flex flex-col items-center hover:border-blue-500 transition-all relative">
              <input type="file" accept=".pdf" onChange={e => setPdfFile(e.target.files[0])} className="absolute inset-0 opacity-0 cursor-pointer" />
              <FileText className="text-zinc-500 mb-2" size={28} />
              <p className="text-sm font-bold text-center">{pdfFile ? pdfFile.name : "Experience PDF (Optional)"}</p>
            </div>
          </div>

          <div className="pt-4 border-t border-zinc-800">
            <button type="submit" disabled={loading} className="w-full py-4 bg-blue-600 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-blue-500 transition-all disabled:opacity-50">
              {loading ? <Loader2 className="animate-spin" /> : <Award />} Submit Experience
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}