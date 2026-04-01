import React, { useRef } from "react";
import { useScroll, useTransform } from "framer-motion";

// Adjust these imports based on your exact file structure
import { GoogleGeminiEffect } from "../components/Google_effect";
import { SparklesCore } from "../components/Sparkle";
// Import the HoverEffect and data we just created
import { HoverEffect, projects } from "../components/Featues/CardHover"; 
import ContactForm from "../components/Contact";

export default function Home() {
  const ref = useRef(null);
  
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });

  // The animation completes at 80% (0.8) of the 400vh scroll distance
  const pathLengthFirst = useTransform(scrollYProgress, [0, 0.8], [0.2, 1.2]);
  const pathLengthSecond = useTransform(scrollYProgress, [0, 0.8], [0.15, 1.2]);
  const pathLengthThird = useTransform(scrollYProgress, [0, 0.8], [0.1, 1.2]);
  const pathLengthFourth = useTransform(scrollYProgress, [0, 0.8], [0.05, 1.2]);
  const pathLengthFifth = useTransform(scrollYProgress, [0, 0.8], [0, 1.2]);

  return (
    <div className="bg-black text-white min-h-screen font-sans">
      
      {/* SECTION 1: GEMINI SCROLL EFFECT */}
      <div className="relative w-full h-[400vh]" ref={ref}>
        <div className="relative z-10 w-full h-[320vh]">
          <GoogleGeminiEffect
            title="One-Stop Hub for Academic Success!"
            description="Empowering students with high-quality learning materials for academic excellence."
            pathLengths={[
              pathLengthFirst,
              pathLengthSecond,
              pathLengthThird,
              pathLengthFourth,
              pathLengthFifth,
            ]}
          />
        </div>
      </div>

      {/* SECTION 2: FEATURES (DENSE SPARKLES + HOVER CARDS) */}
      {/* Changed fixed height to min-h-screen to allow cards to flow naturally */}
      <div className="min-h-screen w-full bg-black flex flex-col items-center pt-20 pb-20 relative z-20">
        
        {/* Features Title & Sparkles */}
        <div className="w-full flex flex-col items-center justify-center relative z-20">
          <h1 className="md:text-7xl text-3xl lg:text-9xl font-bold text-center text-white relative z-20">
            Features
          </h1>
          <div className="w-[40rem] h-40 relative mt-4">
            <div className="absolute inset-x-20 top-0 bg-gradient-to-r from-transparent via-indigo-500 to-transparent h-[2px] w-3/4 blur-sm" />
            <div className="absolute inset-x-20 top-0 bg-gradient-to-r from-transparent via-indigo-500 to-transparent h-px w-3/4" />
            <div className="absolute inset-x-60 top-0 bg-gradient-to-r from-transparent via-sky-500 to-transparent h-[5px] w-1/4 blur-sm" />
            <div className="absolute inset-x-60 top-0 bg-gradient-to-r from-transparent via-sky-500 to-transparent h-px w-1/4" />

            <SparklesCore
              id="features-dense-sparkles"
              background="transparent"
              minSize={0.4}
              maxSize={1}
              particleDensity={1200}
              className="w-full h-full"
              particleColor="#FFFFFF" 
            />

            <div className="absolute inset-0 w-full h-full bg-black [mask-image:radial-gradient(350px_200px_at_top,transparent_20%,white)]"></div>
          </div>
        </div>

        {/* The Card Hover Grid */}
        <div className="max-w-7xl mx-auto px-4 md:px-8 w-full -mt-10 relative z-30">
          <HoverEffect items={projects} />
        </div>
        <ContactForm></ContactForm>

      </div>
    </div>
  );
}