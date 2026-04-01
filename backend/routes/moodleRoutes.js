const express = require('express');
const router = express.Router();

// Make sure all 4 functions are imported here!
const { 
  connectMoodle, 
  getMoodleDeadlines, 
  getMoodleCourses, 
  getMoodleGrades ,
  getMoodleNotifications,
  getMoodleMessages,
  getCourseContents
} = require('../controllers/moodleController');

const { isLoggedIn } = require('../middleware/auth'); 

// 1. Connect Moodle 
router.post('/connect', isLoggedIn, connectMoodle);

// 2. Fetch upcoming deadlines
router.get('/deadlines', isLoggedIn, getMoodleDeadlines);

// 3. Fetch enrolled courses
router.get('/courses', isLoggedIn, getMoodleCourses);

// 4. Fetch live grades
router.get('/grades', isLoggedIn, getMoodleGrades);
// NEW ROUTES
router.get('/notifications', isLoggedIn, getMoodleNotifications);
router.get('/messages', isLoggedIn, getMoodleMessages);
router.get('/course-contents', isLoggedIn, getCourseContents);
module.exports = router;