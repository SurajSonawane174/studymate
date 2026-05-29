  // controllers/moodleController.js
  const User = require('../models/User');

  // IMPORTANT: Replace this with your actual college's Moodle URL
  const MOODLE_BASE_URL = "https://moodle.coep.org.in/moodle";

  // --- 1. CONNECT MOODLE (Get Token) ---
  const connectMoodle = async (req, res) => {
    try {
      const { username, password } = req.body;

      // 1. Hit the Moodle Token Endpoint
      const tokenUrl = `${MOODLE_BASE_URL}/login/token.php?username=${encodeURIComponent(username)}&password=${encodeURIComponent(password)}&service=moodle_mobile_app`;
      
      const response = await fetch(tokenUrl);
      const data = await response.json();

      // 2. Handle Moodle Errors (e.g., wrong password or API disabled)
      if (data.error) {
        return res.status(401).json({ message: "Moodle Login Failed: " + data.error });
      }

      const moodleToken = data.token;

      // 3. Save the token to YOUR database (Assume your User model has a moodleToken field)
      await User.findByIdAndUpdate(req.user._id, { moodleToken: moodleToken });

      res.status(200).json({ message: "Moodle connected successfully!" });
    } catch (error) {
      console.error("Moodle Connection Error:", error);
      res.status(500).json({ message: "Internal server error while connecting to Moodle." });
    }
  };

  // --- 2. FETCH UPCOMING DEADLINES ---
  const getMoodleDeadlines = async (req, res) => {
    try {
      // 1. Get the user's stored Moodle token from your DB
      const user = await User.findById(req.user._id);
      
      if (!user.moodleToken) {
        return res.status(400).json({ message: "Moodle is not connected for this user." });
      }

      // 2. We use the 'core_calendar_get_action_events_by_timesort' function 
      // This is Moodle's built-in way to get upcoming assignments and quizzes!
      const wsFunction = "core_calendar_get_action_events_by_timesort";
      
      const dataUrl = `${MOODLE_BASE_URL}/webservice/rest/server.php?wstoken=${user.moodleToken}&wsfunction=${wsFunction}&moodlewsrestformat=json`;

      const response = await fetch(dataUrl);
      const data = await response.json();

      if (data.exception) {
        return res.status(401).json({ message: "Moodle Token Expired or Invalid. Please reconnect." });
      }

      // 3. Clean up the massive Moodle JSON into just what your frontend needs
      const upcomingAssignments = data.events.map(event => ({
        id: event.id,
        name: event.name,
        courseName: event.course.fullname,
        deadline: new Date(event.timesort * 1000), // Moodle uses Unix timestamps
        url: event.url
      }));

      res.status(200).json(upcomingAssignments);
    } catch (error) {
      console.error("Moodle Fetch Error:", error);
      res.status(500).json({ message: "Failed to fetch deadlines from Moodle." });
    }
  };

  // --- HELPER: GET INTERNAL MOODLE USER ID ---
  // Moodle needs its own internal ID number to fetch personal courses/grades
  const getMoodleUserId = async (token) => {
    const url = `${MOODLE_BASE_URL}/webservice/rest/server.php?wstoken=${token}&wsfunction=core_webservice_get_site_info&moodlewsrestformat=json`;
    const response = await fetch(url);
    const data = await response.json();
    if (data.exception) throw new Error(data.message);
    return data.userid; // e.g., returns 4521
  };

  // --- 3. FETCH ENROLLED COURSES ---
  const getMoodleCourses = async (req, res) => {
    try {
      const user = await User.findById(req.user._id);
      if (!user.moodleToken) return res.status(400).json({ message: "Moodle not connected." });

      // 1. Get internal Moodle ID
      const userid = await getMoodleUserId(user.moodleToken);

      // 2. Fetch the courses
      const wsFunction = "core_enrol_get_users_courses";
      const dataUrl = `${MOODLE_BASE_URL}/webservice/rest/server.php?wstoken=${user.moodleToken}&wsfunction=${wsFunction}&userid=${userid}&moodlewsrestformat=json`;

      const response = await fetch(dataUrl);
      const data = await response.json();

      if (data.exception) return res.status(401).json({ message: "Token expired." });

      // 3. Clean up the massive Moodle response
      const courses = data.map(course => ({
        id: course.id,
        name: course.fullname,
        shortName: course.shortname,
        progress: course.progress, // Sends back a % completion if professors use it!
        completed: course.completed
      }));

      res.status(200).json(courses);
    } catch (error) {
      console.error("Moodle Courses Error:", error);
      res.status(500).json({ message: "Failed to fetch courses." });
    }
  };

  // --- 4. FETCH LIVE GRADES ---
  const getMoodleGrades = async (req, res) => {
    try {
      const user = await User.findById(req.user._id);
      if (!user.moodleToken) return res.status(400).json({ message: "Moodle not connected." });

      const userid = await getMoodleUserId(user.moodleToken);

      // This fetches the overall overview report for all enrolled subjects
      const wsFunction = "gradereport_overview_get_course_grades";
      const dataUrl = `${MOODLE_BASE_URL}/webservice/rest/server.php?wstoken=${user.moodleToken}&wsfunction=${wsFunction}&userid=${userid}&moodlewsrestformat=json`;

      const response = await fetch(dataUrl);
      const data = await response.json();

      if (data.exception) return res.status(401).json({ message: "Token expired." });

      // Clean up the grades data
      const grades = data.grades.map(gradeInfo => ({
        courseId: gradeInfo.courseid,
        grade: gradeInfo.grade, // e.g., "45.00" or "A"
        rawGrade: gradeInfo.rawgrade // e.g., 45.00000
      }));

      res.status(200).json(grades);
    } catch (error) {
      console.error("Moodle Grades Error:", error);
      res.status(500).json({ message: "Failed to fetch grades." });
    }
  };
  // --- 5. FETCH NOTIFICATIONS (The Bell Icon) ---
  const getMoodleNotifications = async (req, res) => {
    try {
      const user = await User.findById(req.user._id);
      if (!user.moodleToken) return res.status(400).json({ message: "Moodle not connected." });
      
      const userid = await getMoodleUserId(user.moodleToken);
      const dataUrl = `${MOODLE_BASE_URL}/webservice/rest/server.php?wstoken=${user.moodleToken}&wsfunction=message_popup_get_popup_notifications&useridto=${userid}&moodlewsrestformat=json`;

      const response = await fetch(dataUrl);
      const data = await response.json();
      if (data.exception) return res.status(401).json({ message: "Token expired." });

      res.status(200).json(data.notifications || []);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch notifications." });
    }
  };

  // --- 6. FETCH PRIVATE MESSAGES ---
  const getMoodleMessages = async (req, res) => {
    try {
      const user = await User.findById(req.user._id);
      if (!user.moodleToken) return res.status(400).json({ message: "Moodle not connected." });
      
      const userid = await getMoodleUserId(user.moodleToken);
      const dataUrl = `${MOODLE_BASE_URL}/webservice/rest/server.php?wstoken=${user.moodleToken}&wsfunction=core_message_get_conversations&userid=${userid}&moodlewsrestformat=json`;

      const response = await fetch(dataUrl);
      const data = await response.json();
      if (data.exception) return res.status(401).json({ message: "Token expired." });

      res.status(200).json(data.conversations || []);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch messages." });
    }
  };

  // --- 7. FETCH COURSE MATERIALS (PDFs, PPTs) ---
  // Note: This requires the frontend to send a specific ?courseId=123 in the URL
  const getCourseContents = async (req, res) => {
    try {
      const user = await User.findById(req.user._id);
      if (!user.moodleToken) return res.status(400).json({ message: "Moodle not connected." });
      
      const { courseId } = req.query;
      if (!courseId) return res.status(400).json({ message: "Course ID is required." });

      const dataUrl = `${MOODLE_BASE_URL}/webservice/rest/server.php?wstoken=${user.moodleToken}&wsfunction=core_course_get_contents&courseid=${courseId}&moodlewsrestformat=json`;

      const response = await fetch(dataUrl);
      const data = await response.json();
      if (data.exception) return res.status(401).json({ message: "Token expired." });

      res.status(200).json(data);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch course contents." });
    }
  };

  module.exports = { connectMoodle, getMoodleDeadlines, getMoodleCourses, getMoodleUserId, getMoodleGrades, getCourseContents, getMoodleMessages, getMoodleNotifications };