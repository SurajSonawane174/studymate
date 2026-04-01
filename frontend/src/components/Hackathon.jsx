import React from "react";
import { Routes, Route } from "react-router-dom";

// Import your existing components
import { TextHoverEffect } from "./Texthover";
import { Cover } from "./Cover";
import { HackathonsList } from "./HackathonsList"; // The component from the Canvas
import HackathonDetailPage from "./HackathonDetailPage"; // The component for the detail page

// This component now acts as a layout and a router for the /hackathon section
export default function Hackathon() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center space-y-6 relative bg-black pt-20">
      {/* Your existing landing page content */}
      <TextHoverEffect text="Hackathon" />
      <h1 className="text-4xl md:text-4xl lg:text-6xl font-semibold max-w-7xl mx-auto text-center mt-2 relative z-20 py-2 bg-clip-text text-transparent bg-gradient-to-b from-neutral-800 via-neutral-700 to-neutral-700 dark:from-neutral-800 dark:via-white dark:to-white">
        Build Bold Ideas at warp speed<br /> with <Cover>Code & Data</Cover>
      </h1>
      
      {/* This nested <Routes> block will render the correct component */}
      <div className="w-full max-w-6xl mx-auto">
        <Routes>
          {/* The 'index' route renders the list when the path is exactly "/hackathon" */}
          <Route index element={<HackathonsList />} />
          
          {/* This route renders the detail page when the path is "/hackathon/:id" */}
          <Route path=":id" element={<HackathonDetailPage />} />
        </Routes>
      </div>
    </div>
  );
}
