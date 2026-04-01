const Material = require('../models/Material');
const User = require('../models/User'); // Check if the path matches your folder structure
const { createClient } = require('@supabase/supabase-js');
// Initialize Supabase client
const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_KEY);

const uploadMaterial = async (req, res) => {
  try {
    const uploaderId = req.user ? req.user._id : req.body.uploader;

    if (!uploaderId) {
      return res.status(401).json({ message: 'You must be logged in to upload materials' });
    }

    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    // 1. Create a clean, unique filename
    const uniqueFileName = `${Date.now()}-${req.file.originalname.replace(/\s+/g, '_')}`;

    // 2. Upload the file to your Supabase 'materials' bucket
    const { data, error } = await supabase.storage
      .from('studymate') // Make sure this matches your bucket name!
      .upload(uniqueFileName, req.file.buffer, {
        contentType: req.file.mimetype,
        upsert: false
      });

    if (error) {
      throw new Error(`Supabase Upload Error: ${error.message}`);
    }

    // 3. Get the public URL of the uploaded file
    const { data: publicUrlData } = supabase.storage
      .from('studymate')
      .getPublicUrl(uniqueFileName);

    // 4. Save to MongoDB
    const newMaterial = new Material({
      ...req.body,
      fileUrl: publicUrlData.publicUrl, // Saves the clean Supabase URL
      uploader: uploaderId
    });

    const savedMaterial = await newMaterial.save();

    res.status(201).json({
      message: 'Material uploaded successfully!',
      material: savedMaterial
    });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};


// READ ALL (UPDATED: course → branch + subject support)
// const getMaterials = async (req, res) => {
//   try {
//     const {course, branch, subject, category, fileType, search } = req.query;

//     let query = {};

//     if (branch) query.branch = branch; // enum → exact match
//     if (course) query.course = course;
//     if (subject) query.subject = new RegExp(subject, 'i');
//     if (category) query.category = category;
//     if (fileType) query.fileType = fileType;

//     if (search) {
//       query.$or = [
//         { title: new RegExp(search, 'i') },
//         { tags: { $in: [new RegExp(search, 'i')] } }
//       ];
//     }

//     const materials = await Material.find(query)
//       .sort({ createdAt: -1 })
//       .populate('uploader', 'name mis profilePic');

//     res.status(200).json(materials);
//   } catch (error) {
//     res.status(500).json({ error: error.message });
//   }
// };
// READ ALL (UPDATED: course → branch + subject support + BOOKMARKS)
const getMaterials = async (req, res) => {
  try {
    // 1. Added 'bookmarked' to the extracted query variables
    const { course, branch, subject, category, fileType, search, bookmarked } = req.query;

    let query = {};

    // 2. Your exact original filters
    if (branch) query.branch = branch; // enum → exact match
    if (course) query.course = course;
    if (subject) query.subject = new RegExp(subject, 'i');
    if (category) query.category = category;
    if (fileType) query.fileType = fileType;

    if (search) {
      query.$or = [
        { title: new RegExp(search, 'i') },
        { tags: { $in: [new RegExp(search, 'i')] } }
      ];
    }

    // 3. NEW: Bookmarked Filter Logic
    if (bookmarked === 'true') {
      if (!req.user) {
        return res.status(401).json({ message: 'Must be logged in to view bookmarks' });
      }

      const user = await User.findById(req.user._id);

      // If they have bookmarks, filter by those exact IDs
      if (user && user.bookmarkedMaterials && user.bookmarkedMaterials.length > 0) {
        query._id = { $in: user.bookmarkedMaterials };
      } else {
        // If they have no bookmarks, safely return an empty array right away
        return res.status(200).json([]);
      }
    }

    // 4. Your exact original database call
    const materials = await Material.find(query)
      .sort({ createdAt: -1 })
      .populate('uploader', 'name mis profilePic');

    // 5. NEW: Attach the `isBookmarked` flag so the React frontend knows to color the icon yellow
    const materialsWithBookmarkFlag = materials.map(mat => {
      const isBookmarked = req.user && req.user.bookmarkedMaterials
        ? req.user.bookmarkedMaterials.includes(mat._id.toString()) 
        : false;
      
      return { ...mat.toObject(), isBookmarked };
    });

    res.status(200).json(materialsWithBookmarkFlag);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
// 2. ADD THIS NEW TOGGLE BOOKMARK CONTROLLER
const toggleBookmark = async (req, res) => {
  try {
    // 1. Ensure user exists in the request (from auth middleware)
    if (!req.user || !req.user._id) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    const userId = req.user._id;
    const materialId = req.params.id;

    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ message: 'User not found' });

    // 2. CRITICAL FIX: If this is an older user account, the array might be undefined.
    // This safely initializes it so the app doesn't crash.
    if (!user.bookmarkedMaterials) {
      user.bookmarkedMaterials = [];
    }

    // 3. CRITICAL FIX: Safely compare MongoDB ObjectIds by converting them to strings
    const isBookmarked = user.bookmarkedMaterials.some(
      (id) => id.toString() === materialId.toString()
    );

    if (isBookmarked) {
      // Remove it
      user.bookmarkedMaterials = user.bookmarkedMaterials.filter(
        (id) => id.toString() !== materialId.toString()
      );
    } else {
      // Add it
      user.bookmarkedMaterials.push(materialId);
    }

    await user.save();

    res.status(200).json({ 
      message: isBookmarked ? 'Bookmark removed' : 'Bookmarked successfully',
      isBookmarked: !isBookmarked 
    });
  } catch (error) {
    // Log the exact error to your Node.js terminal so you can see it if it fails again
    console.error("Bookmark Error:", error); 
    res.status(500).json({ error: error.message });
  }
};

// READ ONE
const getMaterialById = async (req, res) => {
  try {
    const material = await Material.findById(req.params.id)
      .populate('uploader', 'name mis profilePic branch');

    if (!material) {
      return res.status(404).json({ message: 'Material not found' });
    }

    res.status(200).json(material);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// UPDATE
const updateMaterial = async (req, res) => {
  try {
    const material = await Material.findById(req.params.id);
    if (!material) {
      return res.status(404).json({ message: 'Material not found' });
    }

    const isUploader = material.uploader.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isUploader && !isAdmin) {
      return res.status(403).json({
        message: 'Forbidden. You can only edit your own materials.'
      });
    }

    const { uploader, fileUrl, upvotes, ...updateData } = req.body;

    const updatedMaterial = await Material.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    );

    res.status(200).json({
      message: 'Updated successfully',
      material: updatedMaterial
    });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

// DELETE
const deleteMaterial = async (req, res) => {
  try {
    const material = await Material.findById(req.params.id);
    if (!material) {
      return res.status(404).json({ message: 'Material not found' });
    }

    const isUploader = material.uploader.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isUploader && !isAdmin) {
      return res.status(403).json({
        message: 'Forbidden. You can only delete your own materials.'
      });
    }

    await Material.findByIdAndDelete(req.params.id);

    res.status(200).json({ message: 'Material deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// TOGGLE UPVOTE (no change needed)
const toggleUpvote = async (req, res) => {
  try {
    const userId = req.user ? req.user._id : req.body.userId;

    if (!userId) {
      return res.status(401).json({ message: 'Must be logged in to upvote' });
    }

    const material = await Material.findById(req.params.id);
    if (!material) {
      return res.status(404).json({ message: 'Material not found' });
    }

    const userIdStr = userId.toString();

    const hasUpvoted = material.upvotes.some(
      id => id.toString() === userIdStr
    );

    if (hasUpvoted) {
      material.upvotes = material.upvotes.filter(
        id => id.toString() !== userIdStr
      );
    } else {
      material.upvotes.push(userId);
    }

    await material.save();

    res.status(200).json({
      message: hasUpvoted ? 'Upvote removed' : 'Upvoted successfully',
      upvoteCount: material.upvotes.length,
      isUpvoted: !hasUpvoted
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// FILTER METADATA (UPDATED FULLY)
const getFilterMetadata = async (req, res) => {
  try {
    const metadata = await Material.aggregate([
      {
        $group: {
          _id: "$branch", // 🔁 changed from course
          subjects: { $addToSet: "$subject" } // ✅ use subject field
        }
      }
    ]);

    const branchSubjectMap = {};
    let allSubjects = new Set();

    metadata.forEach(item => {
      if (item._id) {
        const validSubjects = item.subjects.filter(
          sub => sub && sub.trim() !== ""
        );

        branchSubjectMap[item._id] = validSubjects;

        validSubjects.forEach(sub => allSubjects.add(sub));
      }
    });
    const courses = await Material.distinct("course");
    const branches = await Material.distinct("branch");
    const years = await Material.distinct("year");
    const categories = await Material.distinct("category");

    res.status(200).json({
      branchSubjectMap,
      courses: courses.filter(Boolean).sort(),
      branches: branches.filter(Boolean).sort(),
      allSubjects: Array.from(allSubjects).sort(),
      years: years.filter(Boolean).sort((a, b) => b - a),
      categories: categories.filter(Boolean).sort()
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const path = require('path');

const downloadFile = async (req, res) => {
  try {
    const filename = req.params.filename;
    // Construct the absolute path to the file
    const filePath = path.join(__dirname, '../uploads', filename);

    // res.download() automatically sets Content-Disposition: attachment
    res.download(filePath, (err) => {
      if (err) {
        res.status(404).send({ message: "File not found or could not be downloaded." });
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

module.exports = {
  uploadMaterial,
  getMaterials,
  getMaterialById,
  updateMaterial,
  deleteMaterial,
  toggleUpvote,
  getFilterMetadata,
  downloadFile,
  toggleBookmark
};