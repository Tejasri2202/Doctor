// import { useState } from "react";

const specialties = [
  {
    id: 1,
    name: "Cardiology",
    icon: "❤️",
    color: "text-red-500",
    bgColor: "bg-red-50 hover:bg-red-100",
  },
  {
    id: 2,
    name: "Neurology",
    icon: "🧠",
    color: "text-blue-500",
    bgColor: "bg-blue-50 hover:bg-blue-100",
  },
  {
    id: 3,
    name: "Dentistry",
    icon: "🦷",
    color: "text-teal-500",
    bgColor: "bg-teal-50 hover:bg-teal-100",
  },
  {
    id: 4,
    name: "Ophthalmology",
    icon: "👁️",
    color: "text-purple-500",
    bgColor: "bg-purple-50 hover:bg-purple-100",
  },
  {
    id: 5,
    name: "Pediatrics",
    icon: "👶",
    color: "text-pink-500",
    bgColor: "bg-pink-50 hover:bg-pink-100",
  },
  {
    id: 6,
    name: "Pulmonology",
    icon: "🫁",
    color: "text-green-500",
    bgColor: "bg-green-50 hover:bg-green-100",
  },
  {
    id: 7,
    name: "Orthopedics",
    icon: "🦴",
    color: "text-orange-500",
    bgColor: "bg-orange-50 hover:bg-orange-100",
  },
  {
    id: 8,
    name: "Allergology",
    icon: "🤧",
    color: "text-yellow-500",
    bgColor: "bg-yellow-50 hover:bg-yellow-100",
  },
  {
    id: 9,
    name: "Immunology",
    icon: "💉",
    color: "text-indigo-500",
    bgColor: "bg-indigo-50 hover:bg-indigo-100",
  },
  {
    id: 10,
    name: "Surgery",
    icon: "🔬",
    color: "text-red-600",
    bgColor: "bg-red-50 hover:bg-red-100",
  },
  {
    id: 11,
    name: "General",
    icon: "👨‍⚕️",
    color: "text-gray-600",
    bgColor: "bg-gray-50 hover:bg-gray-100",
  },
  {
    id: 12,
    name: "Oncology",
    icon: "🏥",
    color: "text-blue-600",
    bgColor: "bg-blue-50 hover:bg-blue-100",
  },
];

export default function SpecialtyGrid() {
  // const [hoveredId, setHoveredId] = useState<number | null>(null);

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <h2 className="text-2xl sm:text-3xl font-bold text-gray-800 mb-8 text-center">
          Our Specialties
        </h2>

        {/* Responsive Grid: 2 cols on mobile, 3 on tablet, 4 on desktop */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6 lg:gap-8">
          {specialties.map((specialty) => (
            <a
              key={specialty.id}
              // href={`/doctors/${specialty.name.toLowerCase()}`}
              className={`group relative flex flex-col items-center p-4 sm:p-6 lg:p-8 rounded-xl ${specialty.bgColor} border border-gray-100 transition-all duration-300 hover:shadow-lg hover:scale-105 hover:border-gray-200 cursor-pointer`}
              // onMouseEnter={() => setHoveredId(specialty.id)}
              // onMouseLeave={() => setHoveredId(null)}
            >
              {/* Icon Container */}
              <div
                className={`${specialty.color} transition-all duration-300 group-hover:scale-110 mb-3 sm:mb-4`}
              >
                <div className="text-4xl sm:text-5xl lg:text-6xl">
                  {specialty.icon}
                </div>
              </div>

              {/* Specialty Name */}
              <h3 className="text-sm sm:text-base lg:text-lg font-semibold text-gray-700 text-center group-hover:text-gray-900 transition-colors duration-300">
                {specialty.name}
              </h3>

              {/* Hover Effect Overlay */}
              <div className="absolute inset-0 rounded-xl bg-gradient-to-t from-white/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />

              {/* Bottom Border Animation */}
              <div
                className={`absolute bottom-0 left-1/2 w-0 h-1 ${specialty.color.replace(
                  "text-",
                  "bg-"
                )} transition-all duration-300 group-hover:w-full group-hover:left-0 rounded-full`}
              />
            </a>
          ))}
        </div>

        {/* Optional: Add a subtle background pattern */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,_rgba(0,0,0,0.03)_1px,_transparent_0)] [background-size:20px_20px] pointer-events-none opacity-30" />
      </div>
    </div>
  );
}
