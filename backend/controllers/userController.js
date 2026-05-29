const User = require('../models/User'); 

const registerUser = async (req, res, next) => {
  try {
    const { password, ...userData } = req.body; 
    const newUser = new User(userData);

    // .register() hashes the password and saves the user to the DB
    const registeredUser = await User.register(newUser, password);
    
    // Auto-login the user immediately after registration
    req.login(registeredUser, (err) => {
      if (err) return next(err); 
      
      res.status(201).json({
        message: 'Student registered and logged in successfully',
        user: registeredUser
      });
    });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const loginUser = (req, res) => {
  res.status(200).json({
    message: 'Logged in successfully',
    user: req.user 
  });
};

const logoutUser = (req, res, next) => {
  req.logout((err) => {
    if (err) { return next(err); }
    res.clearCookie('connect.sid'); 
    res.status(200).json({ message: 'Logged out successfully' });
  });
};

const getAllUsers = async (req, res) => {
  try {
    const users = await User.find({ isActive: true }).select('-__v'); 
    res.status(200).json(users);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const getUserByMis = async (req, res) => {
  try {
    const user = await User.findOne({ mis: req.params.mis, isActive: true })
                           .populate('bookmarkedMaterials');
    
    if (!user) {
      return res.status(404).json({ message: 'Student not found' });
    }
    
    res.status(200).json(user);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const updateUser = async (req, res) => {
  try {
    const { mis, email, password, role, ...updateData } = req.body;

    const updatedUser = await User.findOneAndUpdate(
      { mis: req.params.mis }, 
      updateData,   
      { new: true, runValidators: true }
    );

    if (!updatedUser) {
      return res.status(404).json({ message: 'Student not found' });
    }

    res.status(200).json({
      message: 'Profile updated successfully',
      user: updatedUser
    });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const deleteUser = async (req, res) => {
  try {
    const deletedUser = await User.findOneAndUpdate(
      { mis: req.params.mis }, 
      { isActive: false },
      { new: true }
    );

    if (!deletedUser) {
      return res.status(404).json({ message: 'Student not found' });
    }

    res.status(200).json({ message: 'Account deactivated successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// CHANGE PASSWORD
const changePassword = async (req, res) => {
  try {
    const user = await User.findOne({ mis: req.params.mis });
    if (!user) return res.status(404).json({ message: 'Student not found' });

    // This is a built-in method from passport-local-mongoose!
    await user.changePassword(req.body.oldPassword, req.body.newPassword);
    
    res.status(200).json({ message: 'Password changed successfully' });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

// BOOKMARK A MATERIAL
const bookmarkMaterial = async (req, res) => {
  try {
    const user = await User.findOne({ mis: req.params.mis });
    if (!user) return res.status(404).json({ message: 'Student not found' });

    const materialId = req.body.materialId;

    // Only add it if it's not already bookmarked
    if (!user.bookmarkedMaterials.includes(materialId)) {
      user.bookmarkedMaterials.push(materialId);
      await user.save();
    }
    
    res.status(200).json({ message: 'Material saved to bookmarks!', user });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};
// --- ADD THIS NEW CONTROLLER FUNCTION ---
const getCurrentUser = (req, res) => {
  if (req.isAuthenticated && req.isAuthenticated()) {
    // req.user is populated by Passport based on the session cookie
    // We destructure hash and salt so we don't accidentally send secure data to the frontend
    const { hash, salt, ...safeUser } = req.user._doc || req.user;
    return res.status(200).json(safeUser);
  }
  return res.status(401).json({ message: "Not authenticated" });
};
module.exports = {
  registerUser,
  loginUser,
  logoutUser,
  getAllUsers,
  getUserByMis,
  updateUser,
  deleteUser,
  bookmarkMaterial,
  changePassword,
  getCurrentUser
};