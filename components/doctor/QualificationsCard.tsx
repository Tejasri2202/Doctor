// components/QualificationsCard.tsx
export const QualificationsCard = ({
  qualification,
}: {
  qualification: string;
}) => (
  <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
    <div className="flex items-center mb-6">
      <div className="w-1 h-8 bg-green-500 mr-3 rounded-full"></div>
      <h2 className="text-xl font-semibold text-gray-800">Qualifications</h2>
    </div>

    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">
        Degrees & Certifications
      </label>
      <input
        type="text"
        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-cyan-500"
        value={qualification}
        readOnly
      />
    </div>
  </div>
);
