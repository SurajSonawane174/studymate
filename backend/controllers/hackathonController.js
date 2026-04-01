const Hackathon = require('../models/hackathon'); // Ensure casing matches your file
const { createClient } = require('@supabase/supabase-js');
const path = require('path');

// Initialize Supabase
const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_KEY);

// --- HELPER FUNCTIONS ---
const uploadToSupabase = async (file) => {
  const fileExt = path.extname(file.originalname);
  const uniqueFileName = `${Date.now()}-${Math.round(Math.random() * 1E9)}${fileExt}`;
  
  const { error } = await supabase.storage
    .from('hackathons')
    .upload(uniqueFileName, file.buffer, { contentType: file.mimetype, upsert: false });

  if (error) throw new Error(`Supabase Upload Failed: ${error.message}`);
  const { data } = supabase.storage.from('hackathons').getPublicUrl(uniqueFileName);
  return data.publicUrl;
};

const deleteFromSupabase = async (fileUrl) => {
  if (!fileUrl) return;
  const fileName = fileUrl.split('/').pop(); // Extract filename from the URL
  const { error } = await supabase.storage.from('hackathons').remove([fileName]);
  if (error) console.error("Supabase Delete Error:", error.message);
};


// 1. GET ALL HACKATHONS
const getHackathons = async (req, res) => {
  try {
    const { search, mode } = req.query;
    let query = {};

    if (mode && mode !== 'All') query.mode = mode;
    if (search) {
      query.$or = [
        { title: new RegExp(search, 'i') },
        { organization: new RegExp(search, 'i') },
        { tags: { $in: [new RegExp(search, 'i')] } }
      ];
    }

    const hackathons = await Hackathon.find(query)
      .sort({ date: 1 })
      .populate('postedBy', 'name');
      
    res.status(200).json(hackathons);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// 2. GET HACKATHON BY ID
const getHackathonById = async (req, res) => {
  try {
    const hackathon = await Hackathon.findById(req.params.id).populate('postedBy', 'name');
    if (!hackathon) return res.status(404).json({ message: 'Hackathon not found' });
    res.status(200).json(hackathon);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// 3. CREATE HACKATHON
const createHackathon = async (req, res) => {
  try {
    const { title, organization, description, date, registrationDeadline, mode, location, registrationLink, tags } = req.body;

    if (!req.files || !req.files.banner) {
      return res.status(400).json({ message: 'Banner image is required' });
    }

    const bannerUrl = await uploadToSupabase(req.files.banner[0]);
    let brochureUrl = req.files.brochure ? await uploadToSupabase(req.files.brochure[0]) : "";

    let parsedTags = tags ? (Array.isArray(tags) ? tags : tags.split(',').map(t => t.trim())) : [];

    const newHackathon = await Hackathon.create({
      title, organization, description, date, registrationDeadline, mode, location, registrationLink,
      tags: parsedTags, bannerUrl, brochureUrl,
      postedBy: req.user._id
    });

    res.status(201).json(newHackathon);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// 4. UPDATE HACKATHON
// const updateHackathon = async (req, res) => {
//   try {
//     const hackathon = await Hackathon.findById(req.params.id);
//     if (!hackathon) return res.status(404).json({ message: 'Hackathon not found' });

//     // Verify Ownership
//     if (hackathon.postedBy.toString() !== req.user._id.toString()) {
//       return res.status(401).json({ message: 'Not authorized to update this hackathon' });
//     }

//     let updatedData = { ...req.body };

//     // Handle new banner upload
//     if (req.files && req.files.banner) {
//       await deleteFromSupabase(hackathon.bannerUrl); // Delete old
//       updatedData.bannerUrl = await uploadToSupabase(req.files.banner[0]); // Upload new
//     }

//     // Handle new brochure upload
//     if (req.files && req.files.brochure) {
//       if (hackathon.brochureUrl) await deleteFromSupabase(hackathon.brochureUrl);
//       updatedData.brochureUrl = await uploadToSupabase(req.files.brochure[0]);
//     }

//     if (updatedData.tags) {
//       updatedData.tags = Array.isArray(updatedData.tags) ? updatedData.tags : updatedData.tags.split(',').map(t => t.trim());
//     }

//     const updatedHackathon = await Hackathon.findByIdAndUpdate(req.params.id, updatedData, { new: true });
//     res.status(200).json(updatedHackathon);
//   } catch (error) {
//     res.status(500).json({ error: error.message });
//   }
// };

const updateHackathon = async (req, res) => {
  try {
    const hackathon = await Hackathon.findById(req.params.id);
    if (!hackathon) return res.status(404).json({ message: 'Hackathon not found' });

    // Ownership check
    if (hackathon.postedBy.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    let updatedData = { ...req.body };

    // Handle Banner Update
    if (req.files && req.files.banner) {
      await deleteFromSupabase(hackathon.bannerUrl); // Delete old banner
      updatedData.bannerUrl = await uploadToSupabase(req.files.banner[0]); // Upload new
    }

    // Handle Brochure Update
    if (req.files && req.files.brochure) {
      if (hackathon.brochureUrl) await deleteFromSupabase(hackathon.brochureUrl);
      updatedData.brochureUrl = await uploadToSupabase(req.files.brochure[0]);
    }

    // Process tags if sent as string
    if (typeof updatedData.tags === 'string') {
      updatedData.tags = updatedData.tags.split(',').map(t => t.trim()).filter(Boolean);
    }

    const updatedHackathon = await Hackathon.findByIdAndUpdate(
      req.params.id, 
      { $set: updatedData }, 
      { new: true }
    );

    res.status(200).json(updatedHackathon);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};


// 5. DELETE HACKATHON
const deleteHackathon = async (req, res) => {
  try {
    const hackathon = await Hackathon.findById(req.params.id);
    if (!hackathon) return res.status(404).json({ message: 'Hackathon not found' });

    // Verify Ownership (or add an admin check here if you have admin roles)
    if (hackathon.postedBy.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'Not authorized to delete this hackathon' });
    }

    // Delete files from Supabase first
    await deleteFromSupabase(hackathon.bannerUrl);
    if (hackathon.brochureUrl) await deleteFromSupabase(hackathon.brochureUrl);

    await hackathon.deleteOne();
    res.status(200).json({ message: 'Hackathon deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// 6. AUTO-DELETE PAST HACKATHONS
// Deletes events where the actual event date has passed.
const autoDeletePastHackathons = async (req, res) => {
  try {
    // Find all hackathons where the date is older than today
    const pastHackathons = await Hackathon.find({ date: { $lt: new Date() } });

    let deletedCount = 0;
    for (const hackathon of pastHackathons) {
      await deleteFromSupabase(hackathon.bannerUrl);
      if (hackathon.brochureUrl) await deleteFromSupabase(hackathon.brochureUrl);
      await hackathon.deleteOne();
      deletedCount++;
    }

    res.status(200).json({ message: `Successfully auto-deleted ${deletedCount} past hackathons.` });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

module.exports = { 
  getHackathons, 
  getHackathonById, 
  createHackathon, 
  updateHackathon, 
  deleteHackathon, 
  autoDeletePastHackathons 
};