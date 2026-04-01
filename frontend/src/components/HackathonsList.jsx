import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom"; // 1. Import the useNavigate hook
import { AnimatedPinDemo } from "./3DPinDemo";
import { Loader2, XCircle } from "lucide-react";

export function HackathonsList() {
  const navigate = useNavigate(); // 2. Initialize the hook
  const [hackathons, setHackathons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchHackathons = async () => {
      try {
        const response = await fetch("/api/hackathons");
        if (!response.ok) {
          throw new Error(`HTTP error! Status: ${response.status}`);
        }
        const data = await response.json();
        setHackathons(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchHackathons();
  }, []);

  // 3. Create a handler function for navigation
  const handlePinClick = (id) => {
    navigate(`/hackathon/${id}`);
  };

  if (loading) {
    return (
      <div className="w-full flex justify-center py-10">
        <Loader2 className="w-10 h-10 animate-spin text-blue-500" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="w-full flex flex-col items-center justify-center py-10 text-white">
        <XCircle className="w-10 h-10 text-red-500" />
        <p className="mt-4">Error: {error}</p>
      </div>
    );
  }
  
  return (
    <div className="w-full flex flex-col items-center justify-center py-10">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 px-4 w-full">
        {hackathons.map((hackathon) => (
          // 4. Remove the <Link> wrapper and pass the onClick handler
          <AnimatedPinDemo 
            key={hackathon._id}
            title={hackathon.title} 
            imageSrc={hackathon.imageSrc}
            // The href is no longer needed for navigation here
            // href={hackathon.href} 
            onClick={() => handlePinClick(hackathon._id)}
          />
        ))}
      </div>
    </div>
  );
}
