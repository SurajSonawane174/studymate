const Career = require('../models/Career');
const InviteToken = require('../models/InviteToken');
const User = require('../models/User'); // <--- ADD THIS LINE
const { createClient } = require('@supabase/supabase-js');
const crypto = require('crypto'); // Add this line!
const path = require('path');

// Initialize Supabase
const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_KEY);

// ==========================================
// SUPABASE HELPER FUNCTIONS
// ==========================================

const uploadToSupabase = async (file, bucket) => {
  const fileExt = path.extname(file.originalname);
  const uniqueFileName = `${Date.now()}-${Math.round(Math.random() * 1E9)}${fileExt}`;
  
  const { error } = await supabase.storage
    .from(bucket)
    .upload(uniqueFileName, file.buffer, { 
      contentType: file.mimetype,
      upsert: false 
    });

  if (error) throw new Error(`Supabase Upload Failed: ${error.message}`);
  
  const { data } = supabase.storage.from(bucket).getPublicUrl(uniqueFileName);
  return data.publicUrl;
};

const deleteFromSupabase = async (fileUrl, bucket) => {
  if (!fileUrl) return;
  const fileName = fileUrl.split('/').pop();
  const { error } = await supabase.storage.from(bucket).remove([fileName]);
  if (error) console.error(`Supabase Delete Error (${fileName}):`, error.message);
};

// ==========================================
// CONTROLLER FUNCTIONS
// ==========================================

// 1. GET ALL SUCCESS STORIES
const getCareers = async (req, res) => {
  try {
    const { search, type } = req.query;
    let query = {};
    
    // Filter by Internship or Placement
    if (type && type !== 'All') query.type = type;
    
    // Search across multiple fields
    if (search) {
      query.$or = [
        { studentName: new RegExp(search, 'i') },
        { company: new RegExp(search, 'i') },
        { title: new RegExp(search, 'i') },
        { branch: new RegExp(search, 'i') }
      ];
    }

    const careers = await Career.find(query)
      .sort({ createdAt: -1 }) // Show newest stories first
      .populate('postedBy', 'name');
      
    res.status(200).json(careers);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// 2. CREATE A NEW SUCCESS STORY
const createCareer = async (req, res) => {
  try {
    const { studentName, title, company, type, course, branch, batch, description } = req.body;
    
    let companyLogoUrl = "";
    let experiencePdfUrl = "";

    // Handle multi-file upload
    if (req.files && req.files.companyLogo) {
      companyLogoUrl = await uploadToSupabase(req.files.companyLogo[0], 'careers');
    }
    if (req.files && req.files.experiencePdf) {
      experiencePdfUrl = await uploadToSupabase(req.files.experiencePdf[0], 'careers');
    }

    const newStory = await Career.create({
      studentName, title, company, type, course, branch, batch, description,
      companyLogoUrl, experiencePdfUrl,
      postedBy: req.user._id // Provided by isLoggedIn middleware
    });

    const populatedStory = await Career.findById(newStory._id).populate('postedBy', 'name');
    res.status(201).json(populatedStory);
  } catch (error) {
    console.error("Create Career Error:", error);
    res.status(500).json({ error: error.message });
  }
};

// 3. UPDATE A SUCCESS STORY
const updateCareer = async (req, res) => {
  try {
    const career = await Career.findById(req.params.id);
    if (!career) return res.status(404).json({ message: 'Success story not found' });

    let updatedData = { ...req.body };

    // Update Company Logo if a new one is uploaded
    if (req.files && req.files.companyLogo) {
      if (career.companyLogoUrl) await deleteFromSupabase(career.companyLogoUrl, 'careers');
      updatedData.companyLogoUrl = await uploadToSupabase(req.files.companyLogo[0], 'careers');
    }

    // Update Experience PDF if a new one is uploaded
    if (req.files && req.files.experiencePdf) {
      if (career.experiencePdfUrl) await deleteFromSupabase(career.experiencePdfUrl, 'careers');
      updatedData.experiencePdfUrl = await uploadToSupabase(req.files.experiencePdf[0], 'careers');
    }

    const updatedCareer = await Career.findByIdAndUpdate(
      req.params.id, 
      { $set: updatedData }, 
      { new: true }
    ).populate('postedBy', 'name');

    res.status(200).json(updatedCareer);
  } catch (error) {
    console.error("Update Career Error:", error);
    res.status(500).json({ error: error.message });
  }
};

// 4. DELETE A SUCCESS STORY
const deleteCareer = async (req, res) => {
  try {
    const career = await Career.findById(req.params.id);
    if (!career) return res.status(404).json({ message: 'Success story not found' });

    // Clean up Supabase storage to prevent orphaned files
    if (career.companyLogoUrl) await deleteFromSupabase(career.companyLogoUrl, 'careers');
    if (career.experiencePdfUrl) await deleteFromSupabase(career.experiencePdfUrl, 'careers');

    await career.deleteOne();
    
    res.status(200).json({ message: 'Success story deleted successfully' });
  } catch (error) {
    console.error("Delete Career Error:", error);
    res.status(500).json({ error: error.message });
  }
};

// --- 1. ADMIN: Generate One-Time Link ---
// --- 1. ADMIN: Generate One-Time Link ---
const generateInviteLink = async (req, res) => {
  try {
    const { mis } = req.body;
    
    if (!mis) {
      return res.status(400).json({ message: "MIS Number is required to generate an invite." });
    }
    
    // Create a random, secure 32-character hex string
    const token = crypto.randomBytes(16).toString('hex');
    
    // Set expiration for 7 days from now
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);

    // FIX: Map the 'misNumber' variable to the 'mis' field in your database!
    await InviteToken.create({ token, mis: mis, expiresAt });

    // Ensure this matches your React frontend URL structure!
    const inviteLink = `http://localhost:5173/share-experience/${token}`; // Adjust port to match your Vite/React port
    
    res.status(201).json({ inviteLink, message: "Invite link generated successfully!" });
  } catch (error) {
    console.error("Invite Generation Error:", error); // Logs to your terminal for easy debugging
    res.status(500).json({ error: error.message });
  }
};

// --- 2. STUDENT: Submit via Token ---
const submitCareerViaToken = async (req, res) => {
  try {
    const { token } = req.params;
    
    // 1. Verify Token
    const invite = await InviteToken.findOne({ token, isUsed: false, expiresAt: { $gt: new Date() } });
    if (!invite) {
      return res.status(403).json({ message: "This invite link is invalid, expired, or has already been used." });
    }

    // 2. Process the Form Data
    const { studentName, title, company, type, course, branch, batch, description } = req.body;
    let companyLogoUrl = "";
    let experiencePdfUrl = "";

    if (req.files && req.files.companyLogo) {
      companyLogoUrl = await uploadToSupabase(req.files.companyLogo[0], 'careers');
    }
    if (req.files && req.files.experiencePdf) {
      experiencePdfUrl = await uploadToSupabase(req.files.experiencePdf[0], 'careers');
    }

    // 3. Save the Story (Using the logged-in student's actual ID!)
    const newStory = await Career.create({
      studentName, title, company, type, course, branch, batch, description,
      companyLogoUrl, experiencePdfUrl,
      postedBy: req.user._id // Perfectly secure and tracked
    });

    // 4. BURN THE TOKEN! 
    invite.isUsed = true;
    await invite.save();

    res.status(201).json({ message: "Story submitted successfully!", newStory });
  } catch (error) {
    console.error("Submission Error:", error);
    res.status(500).json({ error: error.message });
  }
};
module.exports = { getCareers, createCareer, updateCareer, deleteCareer, generateInviteLink, submitCareerViaToken };