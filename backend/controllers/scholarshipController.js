const Scholarship = require('../models/Scholarship');
const { createClient } = require('@supabase/supabase-js');
const path = require('path');

// Initialize Supabase
const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_KEY);

const uploadToSupabase = async (file, bucket) => {
  const fileExt = path.extname(file.originalname);
  const uniqueFileName = `${Date.now()}-${Math.round(Math.random() * 1E9)}${fileExt}`;
  const { error } = await supabase.storage.from(bucket).upload(uniqueFileName, file.buffer, { contentType: file.mimetype, upsert: false });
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

// 1. GET ALL SCHOLARSHIPS (With Filtering)
const getScholarships = async (req, res) => {
  try {
    const { search, year, course, category, gender } = req.query;
    let query = {};
    
    if (search) {
      query.$or = [
        { title: new RegExp(search, 'i') },
        { provider: new RegExp(search, 'i') }
      ];
    }

    // Advanced Array Filtering: If they filter by 'SC', it finds scholarships targeting 'SC' OR 'All'
    if (year && year !== 'All') query.targetYears = { $in: [year, 'All'] };
    if (course && course !== 'All') query.targetCourses = { $in: [course, 'All'] };
    if (category && category !== 'All') query.targetCategories = { $in: [category, 'All'] };
    if (gender && gender !== 'All') query.targetGender = { $in: [gender, 'All'] };

    const scholarships = await Scholarship.find(query).sort({ deadline: 1 }).populate('postedBy', 'name');
    res.status(200).json(scholarships);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// 2. CREATE SCHOLARSHIP (Admin Only)
const createScholarship = async (req, res) => {
  try {
    let documentUrl = "";
    if (req.file) {
      documentUrl = await uploadToSupabase(req.file, 'scholarships');
    }

    // Convert comma-separated strings back to arrays if sent via FormData
    const targetYears = req.body.targetYears ? req.body.targetYears.split(',') : ['All'];
    const targetCourses = req.body.targetCourses ? req.body.targetCourses.split(',') : ['All'];
    const targetCategories = req.body.targetCategories ? req.body.targetCategories.split(',') : ['All'];

    const newScholarship = await Scholarship.create({
      ...req.body,
      targetYears, targetCourses, targetCategories,
      documentUrl,
      postedBy: req.user._id
    });

    res.status(201).json(newScholarship);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// 3. UPDATE SCHOLARSHIP (Admin Only)
const updateScholarship = async (req, res) => {
  try {
    const scholarship = await Scholarship.findById(req.params.id);
    if (!scholarship) return res.status(404).json({ message: 'Not found' });

    let updatedData = { ...req.body };

    // Format arrays
    if (req.body.targetYears) updatedData.targetYears = req.body.targetYears.split(',');
    if (req.body.targetCourses) updatedData.targetCourses = req.body.targetCourses.split(',');
    if (req.body.targetCategories) updatedData.targetCategories = req.body.targetCategories.split(',');

    if (req.file) {
      if (scholarship.documentUrl) await deleteFromSupabase(scholarship.documentUrl, 'scholarships');
      updatedData.documentUrl = await uploadToSupabase(req.file, 'scholarships');
    }

    const updated = await Scholarship.findByIdAndUpdate(req.params.id, { $set: updatedData }, { new: true }).populate('postedBy', 'name');
    res.status(200).json(updated);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// 4. DELETE SCHOLARSHIP (Admin Only)
const deleteScholarship = async (req, res) => {
  try {
    const scholarship = await Scholarship.findById(req.params.id);
    if (!scholarship) return res.status(404).json({ message: 'Not found' });

    if (scholarship.documentUrl) await deleteFromSupabase(scholarship.documentUrl, 'scholarships');
    await scholarship.deleteOne();
    
    res.status(200).json({ message: 'Deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

module.exports = { getScholarships, createScholarship, updateScholarship, deleteScholarship };