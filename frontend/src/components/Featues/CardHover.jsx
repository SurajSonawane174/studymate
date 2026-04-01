import { cn } from "../../lib/utils";
import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import { Link } from "react-router-dom";

export const HoverEffect = ({ items, className }) => {
  let [hoveredIndex, setHoveredIndex] = useState(null);

  return (
    <div className={cn("grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 py-10", className)}>
      {items.map((item, idx) => (
        <Link
          to={item?.link}
          key={item?.link + idx}
          className="relative group block p-2 h-full w-full"
          onMouseEnter={() => setHoveredIndex(idx)}
          onMouseLeave={() => setHoveredIndex(null)}
        >
          <AnimatePresence>
            {hoveredIndex === idx && (
              <motion.span
                className="absolute inset-0 h-full w-full bg-slate-800/[0.8] block rounded-3xl"
                layoutId="hoverBackground"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1, transition: { duration: 0.15 } }}
                exit={{ opacity: 0, transition: { duration: 0.15, delay: 0.2 } }}
              />
            )}
          </AnimatePresence>
          <Card>
            <CardTitle>{item.title}</CardTitle>
            <CardDescription>{item.description}</CardDescription>
          </Card>
        </Link>
      ))}
    </div>
  );
};

export const Card = ({ className, children }) => {
  return (
    <div
      className={cn(
        "rounded-2xl h-full w-full p-4 overflow-hidden bg-black border border-gray-700 shadow-md group-hover:border-gray-500 transition-all relative z-20",
        className
      )}
    >
      <div className="relative z-50">
        <div className="p-4">{children}</div>
      </div>
    </div>
  );
};

export const CardTitle = ({ className, children }) => {
  return <h4 className={cn("text-gray-100 font-bold tracking-wide mt-4", className)}>{children}</h4>;
};

export const CardDescription = ({ className, children }) => {
  return <p className={cn("mt-8 text-gray-400 tracking-wide leading-relaxed text-sm", className)}>{children}</p>;
};

// Removed the extra trailing comma at the end of the array
export const projects = [
//   {
//     title: "📜 Previous Year Papers",
//     description: "Access past exam papers for all branches and years to help with your preparation.",
//     link: "/filter",
//   },
//   {
//     title: "📝 Lecture Notes",
//     description: "Download well-structured notes for all subjects, prepared by top students and faculty.",
//     link: "/filter",
//   },
  {
    title: "📚 LIBRARY",
    description: "Get recommended textbooks, reference books, and extra study materials in one place.",
    link: "/library",
  },
  {
    title: "💻 HACKATHONS",
    description: "Participate in coding challenges, hackathons, and competitions to sharpen your skills.",
    link: "/hackathon",
  },
  {
    title: "📢 ANNOUNCEMENTS",
    description: "Find important academic and administrative announcements directly from the college.",
    link: "/notice",
  },
  {
    title: "🎓 CARREAR",
    description: "Get resources, past interview experiences, and preparation materials for placements.",
    link: "/Placement",
  },
  {
    title: "🎭 EVENTS & FESTIVALS",
    description: "Stay updated on upcoming college fests, tech events, and educational workshops.",
    link: "/events",
  },
  {
    title: "🛠 RESEARCH",
    description: "Explore project ideas, documentation, and research papers to boost your academics.",
    link: "/projects",
  },
  {
    title: "🏆 SCHOLARSHIPS",
    description: "Find financial aid, scholarship opportunities, and eligibility criteria for students.",
    link: "/scholarships",
  }
];