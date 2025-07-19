// components/SocialMediaCard.tsx
import { FiInstagram, FiFacebook, FiLinkedin } from "react-icons/fi";

export const SocialMediaCard = ({
  socials,
}: {
  socials?: {
    instagram?: string;
    facebook?: string;
    linkedin?: string;
  };
}) => {
  if (
    !socials ||
    (!socials.instagram && !socials.facebook && !socials.linkedin)
  ) {
    return null;
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <div className="flex items-center mb-6">
        <div className="w-1 h-8 bg-orange-500 mr-3 rounded-full"></div>
        <h2 className="text-xl font-semibold text-gray-800">Social Media</h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {socials.instagram && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center">
              Instagram
            </label>
            <input
              type="text"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-cyan-500"
              value={socials.instagram}
              readOnly
            />
          </div>
        )}

        {socials.facebook && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center">
              Facebook
            </label>
            <input
              type="text"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-cyan-500"
              value={socials.facebook}
              readOnly
            />
          </div>
        )}

        {socials.linkedin && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center">
              LinkedIn
            </label>
            <input
              type="text"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-cyan-500"
              value={socials.linkedin}
              readOnly
            />
          </div>
        )}
      </div>
    </div>
  );
};
