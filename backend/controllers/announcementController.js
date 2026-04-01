const Announcement = require('../models/Announcement');
const { createClient } = require('@supabase/supabase-js');
const path = require('path');

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_KEY);

// --- HELPER: Supabase Delete ---
const deleteFromSupabase = async (fileUrl) => {
  if (!fileUrl) return;
  const fileName = fileUrl.split('/').pop();
  const { error } = await supabase.storage.from('announcements').remove([fileName]);
  if (error) console.error("Supabase Cleanup Error:", error.message);
};

// 1. GET ALL + AUTO-DELETE (20 Day Logic)
const getAnnouncements = async (req, res) => {
  try {
    // --- START AUTO-DELETE ---
    const twentyDaysAgo = new Date();
    twentyDaysAgo.setDate(twentyDaysAgo.getDate() - 20);

    // Find expired notices
    const expiredNotices = await Announcement.find({ createdAt: { $lt: twentyDaysAgo } });
    
    for (const notice of expiredNotices) {
      if (notice.attachmentUrl) await deleteFromSupabase(notice.attachmentUrl);
      await notice.deleteOne();
    }
    // --- END AUTO-DELETE ---

    const { search, category, priority } = req.query;
    let query = {};

    if (category && category !== 'All') query.category = category;
    if (priority && priority !== 'All') query.priority = priority;
    if (search) {
      query.$or = [
        { title: new RegExp(search, 'i') },
        { content: new RegExp(search, 'i') }
      ];
    }

    const announcements = await Announcement.find(query)
      .sort({ createdAt: -1 })
      .populate('postedBy', 'name');
      
    res.status(200).json(announcements);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// 2. CREATE ANNOUNCEMENT (Admin Only)
const createAnnouncement = async (req, res) => {
  try {
    const { title, content, category, priority } = req.body;
    let attachmentUrl = "";
    
    if (req.file) {
      const fileExt = path.extname(req.file.originalname);
      const uniqueFileName = `${Date.now()}${fileExt}`;
      const { error } = await supabase.storage
        .from('announcements')
        .upload(uniqueFileName, req.file.buffer, { contentType: req.file.mimetype });

      if (error) throw error;
      const { data } = supabase.storage.from('announcements').getPublicUrl(uniqueFileName);
      attachmentUrl = data.publicUrl;
    }

    const newAnnouncement = await Announcement.create({
      title, content, category, priority, attachmentUrl,
      postedBy: req.user._id
    });

    await newAnnouncement.populate('postedBy', 'name');
    res.status(201).json(newAnnouncement);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// 3. UPDATE ANNOUNCEMENT
const updateAnnouncement = async (req, res) => {
  try {
    const announcement = await Announcement.findById(req.params.id);
    if (!announcement) return res.status(404).json({ message: 'Not found' });

    let updatedData = { ...req.body };

    if (req.file) {
      if (announcement.attachmentUrl) await deleteFromSupabase(announcement.attachmentUrl);
      const fileExt = path.extname(req.file.originalname);
      const fileName = `${Date.now()}${fileExt}`;
      await supabase.storage.from('announcements').upload(fileName, req.file.buffer);
      const { data } = supabase.storage.from('announcements').getPublicUrl(fileName);
      updatedData.attachmentUrl = data.publicUrl;
    }

    const updatedAnnouncement = await Announcement.findByIdAndUpdate(
      req.params.id, 
      { $set: updatedData }, 
      { new: true }
    ).populate('postedBy', 'name');

    res.status(200).json(updatedAnnouncement);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// 4. DELETE ANNOUNCEMENT
const deleteAnnouncement = async (req, res) => {
  try {
    const announcement = await Announcement.findById(req.params.id);
    if (!announcement) return res.status(404).json({ message: 'Not found' });

    if (announcement.attachmentUrl) await deleteFromSupabase(announcement.attachmentUrl);

    await announcement.deleteOne();
    res.status(200).json({ message: 'Deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

module.exports = { getAnnouncements, createAnnouncement, updateAnnouncement, deleteAnnouncement };