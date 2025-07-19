// components/LocationsCard.tsx
import { FiPlus, FiMapPin } from "react-icons/fi";

type Location = {
  address: string;
  city: string;
  state: string;
  country: string;
};

interface LocationsCardProps {
  locations: Location[];
}

export function LocationsCard({ locations }: LocationsCardProps) {
  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <div className="flex items-center mb-6">
        <div className="w-1 h-8 bg-blue-500 mr-3 rounded-full"></div>
        <h2 className="text-xl font-semibold text-gray-800">
          Practice Locations
        </h2>
      </div>

      <div className="mb-4 relative">
        <input
          type="text"
          placeholder="Add new location"
          className="w-full px-3 py-2 pr-10 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-cyan-500"
        />
        <button className="absolute right-2 top-2 text-cyan-500 hover:text-cyan-600">
          <FiPlus size={20} />
        </button>
      </div>

      <div className="space-y-2">
        {locations.map((location, index) => (
          <div
            key={index}
            className="flex items-center p-3 bg-gray-50 rounded-md"
          >
            <FiMapPin className="text-gray-500 mr-2" />
            <span>
              {location.address}, {location.city}, {location.state},{" "}
              {location.country}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
