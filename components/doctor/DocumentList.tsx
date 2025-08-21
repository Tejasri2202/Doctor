import React from "react";
import { FaEye, FaUpload } from "react-icons/fa";

interface DoctorDocuments {
  practiceLicense?: string;
  medicalCertificate?: string;
  identityProof?: string;
}

interface Doctor {
  documents?: DoctorDocuments;
}

const DocumentList = ({ doctor }: { doctor: Doctor }) => {
  return (
    <div className="space-y-2">
      {/* Practice License */}
      <div className="flex items-center justify-between bg-blue-50 p-3 rounded-md">
        <div>
          <h4 className="text-gray-900 text-sm font-medium">
            Practice License
          </h4>
          <p className="text-gray-600 text-xs">
            Upload your valid practice license
          </p>
        </div>
        <div className="flex gap-2">
          <button className="flex items-center gap-2 bg-transparent border border-blue-500 text-blue-500 hover:bg-blue-50 px-3 py-1 rounded-md text-xs font-medium transition-colors">
            <FaUpload className="w-3 h-3" />
            Upload
          </button>
          {doctor?.documents?.practiceLicense && (
            <a
              href={doctor.documents.practiceLicense}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 bg-blue-500 text-white hover:bg-blue-600 px-3 py-1 rounded-md text-xs font-medium transition-colors"
            >
              <FaEye className="w-3 h-3" />
              View
            </a>
          )}
        </div>
      </div>

      {/* Medical Certificate */}
      <div className="flex items-center justify-between bg-blue-50 p-3 rounded-md">
        <div>
          <h4 className="text-gray-900 text-sm font-medium">
            Medical Certificate
          </h4>
          <p className="text-gray-600 text-xs">
            Submit your recent medical certificate
          </p>
        </div>
        <div className="flex gap-2">
          <button className="flex items-center gap-2 bg-transparent border border-blue-500 text-blue-500 hover:bg-blue-50 px-3 py-1 rounded-md text-xs font-medium transition-colors">
            <FaUpload className="w-3 h-3" />
            Upload
          </button>
          {doctor?.documents?.medicalCertificate && (
            <a
              href={doctor?.documents.medicalCertificate}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 bg-blue-500 text-white hover:bg-blue-600 px-3 py-1 rounded-md text-xs font-medium transition-colors"
            >
              <FaEye className="w-3 h-3" />
              View
            </a>
          )}
        </div>
      </div>

      {/* Identity Proof */}
      <div className="flex items-center justify-between bg-blue-50 p-3 rounded-md">
        <div>
          <h4 className="text-gray-900 text-sm font-medium">Identity Proof</h4>
          <p className="text-gray-600 text-xs">
            Upload a valid government-issued identity proof
          </p>
        </div>
        <div className="flex gap-2">
          <button className="flex items-center gap-2 bg-transparent border border-blue-500 text-blue-500 hover:bg-blue-50 px-3 py-1 rounded-md text-xs font-medium transition-colors">
            <FaUpload className="w-3 h-3" />
            Upload
          </button>
          {doctor?.documents?.identityProof && (
            <a
              href={doctor?.documents.identityProof}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 bg-blue-500 text-white hover:bg-blue-600 px-3 py-1 rounded-md text-xs font-medium transition-colors"
            >
              <FaEye className="w-3 h-3" />
              View
            </a>
          )}
        </div>
      </div>

      <p className="text-gray-600 text-xs">
        Your documents are under review. This usually takes up to 48 hours.
      </p>
    </div>
  );
};

export default DocumentList;
