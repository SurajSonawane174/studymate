import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import Home from "./pages/Home";
// import Home from './components/home'
// import Hackathon from "./components/Hackathon";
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

// IMPORT THE BOUNCER COMPONENT
import ProtectedRoute from "./pages/auth/ProtectedRoute"; 

function App() {
  return (
    <Router>
      <Navbar /> 
      <Routes>
        {/* 🔓 TRUE PUBLIC ROUTES (Only Login and Register) */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/" element={<Home />} />

        {/* 🔒 100% PROTECTED ROUTES (Must be logged in to see ANY of these) */}
        <Route path="/library" element={<ProtectedRoute><Materials /></ProtectedRoute>} />
        <Route path="/hackathon/*" element={<ProtectedRoute><Hackathon /></ProtectedRoute>} />
        <Route path="/events" element={<ProtectedRoute><Events /></ProtectedRoute>} />
        <Route path="/notice" element={<ProtectedRoute><Announcements /></ProtectedRoute>} />
        <Route path="/filter" element={<ProtectedRoute><AdvancedFilter /></ProtectedRoute>} />
        <Route path="/placement" element={<ProtectedRoute><Careers /></ProtectedRoute>} />
        <Route path="/share-experience/:token" element={<ProtectedRoute><StudentStorySubmit /></ProtectedRoute>} />
        <Route path="/scholarships" element={<ProtectedRoute><Scholarships /></ProtectedRoute>} />
        <Route path="/academic-profile" element={<ProtectedRoute><AcademicProfile /></ProtectedRoute>} />
        <Route path="/academic-god-mode" element={<ProtectedRoute><MoodleExplorer /></ProtectedRoute>} />
        {/* <Route path="/placement" element={<ProtectedRoute><Placement /></ProtectedRoute>} /> */}
        {/* <Route path="/notice" element={<ProtectedRoute><NoticeBoard /></ProtectedRoute>} /> */}
        <Route path="/Profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
        <Route path="/Profile/edit" element={<ProtectedRoute><EditProfile /></ProtectedRoute>} />
        <Route path="/library/new" element={<ProtectedRoute><UploadMaterial /></ProtectedRoute>} />
      </Routes>
      <FloatingSocialShare /> 
      <Footer />  
    </Router>
  );
}

export default App;