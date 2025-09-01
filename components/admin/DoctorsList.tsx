import React from "react";
import Link from "next/link";
import { FaEye, FaCheck, FaTimes } from "react-icons/fa";

type Doctor = {
  id: string;
  name: string;
  specialty: string;
  email: string;
  status: "pending" | "approved" | "rejected";
};

interface DoctorsListProps {
  doctors: Doctor[];
  getStatusBadge: (status: Doctor["status"]) => React.ReactNode;
  updateDoctorStatusClick: (
    id: string,
    newStatus: "approved" | "rejected"
  ) => void;
}

const DoctorsList: React.FC<DoctorsListProps> = ({
  doctors,
  getStatusBadge,
  updateDoctorStatusClick,
}) => {
  return (
    <div className="bg-white p-6 rounded-xl shadow-lg space-y-4">
      <h2 className="text-xl font-semibold text-gray-800">
        Registered Doctors
      </h2>

      {doctors.map((doc) => (
        <div
          key={doc.id}
          className="flex justify-between items-center p-4 bg-gray-50 rounded-lg"
        >
          {/* Doctor Info */}
          <div>
            <p className="font-medium text-gray-800">{doc.name}</p>
            <p className="text-sm text-gray-500">{doc.specialty}</p>
            <p className="text-xs text-gray-400">{doc.email}</p>
          </div>

          {/* Actions */}
          <div className="flex gap-2 items-center">
            {getStatusBadge(doc.status)}

            <Link
              href={`/admin/doctor/${doc.id}`}
              className="flex items-center gap-1 text-sm bg-blue-500 text-white px-3 py-1.5 rounded-lg hover:bg-blue-600 transition"
            >
              <FaEye /> View
            </Link>

            {doc.status === "pending" && (
              <>
                <button
                  onClick={() => updateDoctorStatusClick(doc.id, "approved")}
                  className="flex items-center gap-1 text-sm bg-emerald-500 text-white px-3 py-1.5 rounded-lg hover:bg-emerald-600 transition"
                >
                  <FaCheck /> Approve
                </button>

                <button
                  onClick={() => updateDoctorStatusClick(doc.id, "rejected")}
                  className="flex items-center gap-1 text-sm bg-rose-500 text-white px-3 py-1.5 rounded-lg hover:bg-rose-600 transition"
                >
                  <FaTimes /> Reject
                </button>
              </>
            )}
          </div>
        </div>
      ))}

      {doctors.length === 0 && (
        <p className="text-gray-500 text-sm text-center py-4">
          No registered doctors found.
        </p>
      )}
    </div>
  );
};

export default DoctorsList;
