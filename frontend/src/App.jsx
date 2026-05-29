import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { useState, useEffect } from "react"; 

import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import Hackathon from "./pages/hackathon/Hackathons";
import Announcements from "./pages/Announcements/Announcements";
import NoticeBoard from "./components/Notice";
import Events from "./components/Events";
import FloatingSocialShare from "./components/FloatinnShare";
import "./App.css";
import Footer from "./components/Footer";
import AdvancedFilter from "./components/filter";
import Placement from "./components/placement";
import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import Profile from "./pages/auth/Profile";
import EditProfile from "./pages/auth/EditProfile";
import Materials from "./pages/Material/Material";
import UploadMaterial from "./pages/Material/UploadMaterial";
import Careers from "./pages/Careers/Careers";
import StudentStorySubmit from "./pages/Careers/StudentStorySubmit";
import Scholarships from "./pages/Scholarships/Scholarships";
import AcademicProfile from "./pages/AcademicProfile/AcademicProfile";
import MoodleExplorer from "./pages/moodle/MoodleExplorer";
import NotificationBell from "./pages/Notification/NotificationBell";
import ProtectedRoute from "./pages/auth/ProtectedRoute"; 
import ChatWidget from "./pages/chitchat/ChatWidget";
// --- IMPORT YOUR CHAT COMPONENTS ---
import FloatingChatWidget from "./pages/chitchat/FloatingChatWidget"; 
import TestChatRoom from "./pages/chitchat/TestChatRoom";
import ChatDashboard from "./pages/chitchat/ChatDashboard"; // Kept just in case you use it elsewhere
import WhatsAppApp from "./pages/whatsapp/WhatsAppApp";
import FloatingWhatsAppWidget from "./pages/whatsapp/components/FloatingWhatsAppWidget";
function App() {
  // 1. State to hold the active user's session data
  const [currentUser, setCurrentUser] = useState(null); 

  // 2. Fetch the session when the app loads
  useEffect(() => {
    // This hits your backend to check if the Passport session cookie is valid
    // (Make sure you have a route in your backend like router.get('/me', ...) that returns req.user)
    fetch('http://localhost:8080/api/user/me', { 
      credentials: 'include' // CRITICAL: Sends the session cookie
    })
      .then(res => {
        if (res.ok) return res.json();
        throw new Error('No active session');
      })
      .then(userData => {
        // User is logged in! Set the state so the widget appears.
        setCurrentUser(userData); 
      })
      .catch(err => {
        // User is not logged in (e.g., they are on the /login screen). 
        // We leave currentUser as null so the chat stays hidden.
        console.log("Chat widget hidden: User not authenticated.");
      });
  }, []);

  return (
    <Router>
      <Navbar /> 
      
      <Routes>
        {/* 🔓 TRUE PUBLIC ROUTES */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/" element={<Home />} />

        {/* 🔒 100% PROTECTED ROUTES */}
        <Route path="/library" element={<ProtectedRoute><Materials /></ProtectedRoute>} />
        <Route path="/hackathon" element={<ProtectedRoute><Hackathon /></ProtectedRoute>} />
        <Route path="/events" element={<ProtectedRoute><Events /></ProtectedRoute>} />
        <Route path="/notice" element={<ProtectedRoute><Announcements /></ProtectedRoute>} />
        <Route path="/filter" element={<ProtectedRoute><AdvancedFilter /></ProtectedRoute>} />
        <Route path="/placement" element={<ProtectedRoute><Careers /></ProtectedRoute>} />
        <Route path="/share-experience/:token" element={<ProtectedRoute><StudentStorySubmit /></ProtectedRoute>} />
        <Route path="/scholarships" element={<ProtectedRoute><Scholarships /></ProtectedRoute>} />
        <Route path="/academic-profile" element={<ProtectedRoute><AcademicProfile /></ProtectedRoute>} />
        <Route path="/academic-god-mode" element={<ProtectedRoute><MoodleExplorer /></ProtectedRoute>} />
        <Route path="/Profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
        <Route path="/Profile/edit" element={<ProtectedRoute><EditProfile /></ProtectedRoute>} />
        <Route path="/library/new" element={<ProtectedRoute><UploadMaterial /></ProtectedRoute>} />
        <Route path="/try" element={<ProtectedRoute><NotificationBell /></ProtectedRoute>} />
        
        {/* If you still want a full-page chat route in addition to the widget */}
        <Route path="/chitchat" element={<ProtectedRoute><TestChatRoom /></ProtectedRoute>} />
      </Routes>
      
      {/* --- GLOBAL FLOATING WIDGETS --- */}
      <FloatingSocialShare /> 

      {/* 3. The Chat Widget (Only renders if a session was successfully fetched) */}
      {/* {currentUser && <WhatsAppApp currentUser={currentUser} />} */}
      {/* 3. The Chat Widget (Only renders if a session was successfully fetched) */}
{currentUser && <FloatingWhatsAppWidget currentUser={currentUser} />}
      
      <Footer />  
    </Router>
  );
}

export default App;