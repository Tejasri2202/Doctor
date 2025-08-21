"use client";

import DocumentList from "@components/doctor/DocumentList";
import { useDoctorStore } from "@stores/doctorStore";
import Link from "next/link";
import React from "react";
import {
  FaUsers,
  FaTrophy,
  FaCreditCard,
  FaUser,
  FaCog,
  FaUpload,
  FaEye,
} from "react-icons/fa";

const page = () => {
  const doctor = useDoctorStore((state) => state.doctor);
  return (
    <div className="p-4 space-y-4">
      {/* First Row - 3 Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Total Referrals Card */}
        <div className="bg-white rounded-lg shadow-md p-4">
          <h3 className="text-gray-600 text-xs font-medium mb-1">
            Total Referrals
          </h3>
          <div className="flex justify-between items-center">
            <p className="text-2xl font-bold text-gray-900">24</p>
            <FaUsers className="w-6 h-6 text-blue-500" />
          </div>
        </div>

        {/* Subscription Card */}
        <div className="bg-white rounded-lg shadow-md p-4">
          <h3 className="text-gray-600 text-xs font-medium mb-1">
            Subscription
          </h3>
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-2">
              <FaTrophy className="w-4 h-4 text-gray-400" />
              <span className="px-2 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                Inactive
              </span>
            </div>
            <button className="bg-blue-500 hover:bg-blue-600 text-white px-3 py-1 rounded-none text-xs font-medium transition-colors">
              Upgrade
            </button>
          </div>
        </div>

        {/* Payment Method Card */}
        <div className="bg-white rounded-lg shadow-md p-4">
          <h3 className="text-gray-600 text-xs font-medium mb-1">
            Payment Method
          </h3>
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-2">
              <FaCreditCard className="w-4 h-4 text-gray-400" />
              <span className="text-gray-500 text-xs">Not Set</span>
            </div>
            <button className="bg-transparent border border-blue-500 hover:bg-blue-50 text-blue-500 px-3 py-1 rounded-none text-xs font-medium transition-colors">
              Update
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Profile Settings Card */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center gap-3 mb-3">
            <FaUser className="w-5 h-5 text-gray-600" />
            <h3 className="text-gray-900 text-lg font-medium">
              Profile Settings
            </h3>
          </div>
          <div className="flex justify-between items-center">
            <p className="text-gray-600 text-sm">
              Update your professional details, contact information and locaios.
            </p>
            <Link href="/dashboard">
              <button className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-none text-sm font-medium transition-colors ml-4 shrink-0">
                Edit Profile
              </button>
            </Link>
          </div>
        </div>

        {/* Account Settings Card */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center gap-3 mb-3">
            <FaCog className="w-5 h-5 text-gray-600" />
            <h3 className="text-gray-900 text-lg font-medium">
              Account Settings
            </h3>
          </div>
          <div className="flex justify-between items-center">
            <p className="text-gray-600 text-sm">
              Manage notifications, privacy, and security preferences.
            </p>
            <button className="bg-transparent border border-gray-400 hover:bg-gray-100 text-gray-700 px-4 py-2 rounded-none text-sm font-medium transition-colors ml-4 shrink-0">
              Manage Account
            </button>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-md p-4">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-gray-900 text-md font-medium">
            Verified Documents
          </h2>
          <span className="px-2 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
            Pending
          </span>
        </div>

        {/* Document Items */}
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
              <h4 className="text-gray-900 text-sm font-medium">
                Identity Proof
              </h4>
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
      </div>
    </div>
  );
};

export default page;
