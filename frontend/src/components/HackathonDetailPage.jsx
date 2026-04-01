    import React, { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom"; // useParams to read the URL ID
import { Loader2, XCircle, CalendarDays, ArrowLeft } from "lucide-react";

// Helper function to format dates
const formatDate = (dateString) => {
  if (!dateString) return "Not specified";
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
};

// This is the new component for the individual hackathon page
export default function HackathonDetailPage() {
  const { id } = useParams(); // Get the 'id' from the URL, e.g., /hackathon/:id
  const [hackathon, setHackathon] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchHackathonDetails = async () => {
      try {
        // Fetch data for this specific hackathon
        const response = await fetch(`/api/hackathons/${id}`);
        if (!response.ok) {
          throw new Error(`Hackathon not found. Status: ${response.status}`);
        }
        const data = await response.json();
        setHackathon(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchHackathonDetails();
  }, [id]); // Re-run this effect if the ID in the URL changes

  if (loading) {
    return (
      <div className="w-full flex flex-col items-center justify-center min-h-screen bg-black text-white">
        <Loader2 className="w-12 h-12 animate-spin text-blue-500" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="w-full flex flex-col items-center justify-center min-h-screen bg-black text-white">
        <XCircle className="w-12 h-12 text-red-500" />
        <p className="mt-4 text-lg">Error: {error}</p>
        <Link to="/hackathon" className="mt-4 text-blue-400 hover:underline">Back to list</Link>
      </div>
    );
  }

  return (
    <div className="bg-black text-white min-h-screen p-4 sm:p-8">
      <div className="max-w-4xl mx-auto">
        <Link to="/hackathon" className="inline-flex items-center gap-2 text-blue-400 hover:underline mb-8">
          <ArrowLeft size={16} />
          Back to All Hackathons
        </Link>
        
        <div className="bg-gray-900 rounded-lg shadow-xl overflow-hidden">
          <img src={hackathon.imageSrc} alt={hackathon.title} className="w-full h-64 object-cover" />
          <div className="p-6 sm:p-8">
            <h1 className="text-3xl sm:text-4xl font-bold mb-4">{hackathon.title}</h1>
            <p className="text-gray-300 mb-6">{hackathon.description}</p>
            
            <div className="space-y-4 border-t border-gray-700 pt-6">
              <div className="flex items-center">
                <CalendarDays className="w-5 h-5 mr-3 text-blue-400" />
                <strong>Event Date:</strong>
                <span className="ml-2">{formatDate(hackathon.eventDate)}</span>
              </div>
              <div className="flex items-center">
                <CalendarDays className="w-5 h-5 mr-3 text-red-400" />
                <strong>Register By:</strong>
                <span className="ml-2">{formatDate(hackathon.registrationDeadline)}</span>
              </div>
            </div>

            <div className="mt-8 text-center">
              <a
                href={hackathon.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block bg-blue-600 text-white px-8 py-3 rounded-lg hover:bg-blue-700 transition-colors font-semibold"
              >
                Visit Official Page
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
    