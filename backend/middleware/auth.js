const isLoggedIn = (req, res, next) => {
    if (req.isAuthenticated && req.isAuthenticated()) {
        return next();
    }
    return res.status(401).json({ message: 'Unauthorized. Please log in first.' });
};

// Middleware to restrict access to Admins
const isAdmin = (req, res, next) => {
  if (req.user && req.user.role === "admin") {
    console.log(user.role);
    
    next();
  } else {
    console.log(user.role);
    
    res.status(403).json({ message: "Forbidden: Only admins can perform this action." });
  }
};
module.exports = {isLoggedIn,isAdmin};