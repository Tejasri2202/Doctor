"use client";

import { useDoctorStore } from "@stores/doctorStore";
import Link from "next/link";
import { toast } from "react-toastify";
import { getDoctorReferral, getSpecificDoctor } from "service/apiService";
import React, { useState, useRef, useEffect } from "react";
import {
  FaUsers,
  FaTrophy,
  FaCreditCard,
  FaUser,
  FaCog,
  FaUpload,
  FaEye,
  FaSpinner,
  FaPaperPlane,
  FaInbox,
} from "react-icons/fa";
import axios from "axios";
//import ChangePasswordModal from "@components/common/ChangePasswordModal";
import ChangePasswordModal from "@components/common/changePasswordModal";

interface DoctorDocument {
  practiceLicense?: string;
  medicalCertificate?: string;
  identityProof?: string;
}

interface UploadState {
  practiceLicense: boolean;
  medicalCertificate: boolean;
  identityProof: boolean;
}

const DoctorDashboard: React.FC = () => {
  const doctor = useDoctorStore((state) => state.doctor);
  const updateDoctor = useDoctorStore((state) => state.updateDoctor);
  const [isLoading, setIsLoading] = useState(true);
  const [referralCounts, setReferralCounts] = useState({
    sent: 0,
    received: 0
  });

  // Fetch subscription status on dashboard load
  useEffect(() => {
    const fetchDoctorStatus = async () => {
      if (!doctor?.id) return;
      
      try {
        const response = await getSpecificDoctor(doctor.id);
        if (response.success && response.doctor) {
          // Update doctor store with latest subscription status
          updateDoctor({
            isSubscribed: response.doctor.isSubscribed,
            subscriptionStatus: response.doctor.subscriptionStatus,
            paymentStatus: response.doctor.paymentStatus,
          });
        }
      } catch (error) {
        console.error("Error fetching doctor status:", error);
      }
    };
    
    fetchDoctorStatus();
  }, [doctor?.id, updateDoctor]);

  // Fetch referral counts to match the Referrals page
  useEffect(() => {
    const fetchReferralCounts = async () => {
      if (!doctor?.id) return;
      
      try {
        setIsLoading(true);
        const response = await getDoctorReferral(doctor.id);
        
        // Log the full response to debug the structure
        console.log('Referral API Response:', response);
        
        // Handle both possible response structures
        const responseData = response.data?.data || response.data;
        const sentReferrals = responseData?.sentReferrals || [];
        const receivedReferrals = responseData?.receivedReferrals || [];
        
        const counts = {
          sent: Array.isArray(sentReferrals) ? sentReferrals.length : 0,
          received: Array.isArray(receivedReferrals) ? receivedReferrals.length : 0
        };
        
        console.log('Calculated counts:', counts);
        
        // Update both local state and global store
        setReferralCounts(counts);
        updateDoctor({ 
          totalSentReferrals: counts.sent, 
          totalReceivedReferrals: counts.received 
        });
      } catch (error) {
        console.error("Error fetching referral counts:", error);
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchReferralCounts();
    
    // Optional: Add an interval to refresh data periodically
    const interval = setInterval(fetchReferralCounts, 30000); // Refresh every 30 seconds
    
    return () => clearInterval(interval);
  }, [doctor?.id, updateDoctor]);

  const [uploading, setUploading] = useState<UploadState>({
    practiceLicense: false,
    medicalCertificate: false,
    identityProof: false,
  });

  const [isChangePasswordOpen, setChangePasswordOpen] = useState(false);

  const fileInputRefs = {
    practiceLicense: useRef<HTMLInputElement>(null),
    medicalCertificate: useRef<HTMLInputElement>(null),
    identityProof: useRef<HTMLInputElement>(null),
  };

  const handleFileUpload = async (
    docType: keyof DoctorDocument,
    file: File
  ) => {
    if (!file || !doctor) return;

    if (file.type !== "application/pdf") {
      alert("Please upload a PDF file");
      return;
    }

    setUploading((prev) => ({ ...prev, [docType]: true }));

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("docType", docType);
      formData.append("doctorId", doctor.id);
      const response = await axios.post("/api/upload-doc", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
        timeout: 60000,
      });

      if (response.data.success) {
        const updatedDoctor = {
          ...doctor,
          documents: {
            ...doctor.documents,
            [docType]: response.data.fileUrl,
          },
        };

        if (updateDoctor) {
          updateDoctor(updatedDoctor);
        }

        alert("Document uploaded successfully!");
      }
    } catch (error: any) {
      toast.error(error.response?.data?.error || "Upload failed");
    } finally {
      setUploading((prev) => ({ ...prev, [docType]: false }));
    }
  };

  const handleUploadClick = (docType: keyof DoctorDocument) => {
    const inputRef = fileInputRefs[docType];
    if (inputRef && inputRef.current) {
      inputRef.current.click();
    }
  };

  const handleFileChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    docType: keyof DoctorDocument
  ) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFileUpload(docType, file);
    }
    e.target.value = "";
  };

  const hasDocument = (docType: keyof DoctorDocument): boolean => {
    return !!(doctor?.documents && doctor.documents[docType]);
  };

  // Determine subscription/payment active status using multiple signals
  const getSubscriptionStatus = () => {
    if (!doctor) return { status: "Inactive", isActive: false } as const;
    const paid = Boolean(
      doctor.isSubscribed ||
      doctor.subscriptionStatus === "active" ||
      (doctor as any)?.paymentStatus === true
    );
    return {
      status: paid ? "Active" : "Inactive",
      isActive: paid,
    } as const;
  };

  const subscriptionInfo = getSubscriptionStatus();

  return (
    <div className="p-4 space-y-4">
      {/* First Row - Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Referrals Card - Always visible */}
        <div className="bg-white rounded-lg shadow-md p-4">
          <h3 className="text-gray-600 text-xs font-medium mb-4">Referrals</h3>
          <div className="grid grid-cols-3 gap-4">
            {/* Total */}
            <div className="flex flex-col items-center text-center">
              <p className="text-lg font-bold text-gray-900 mb-1">
                {isLoading ? '...' : (referralCounts.sent + referralCounts.received).toLocaleString()}
              </p>
              <p className="text-xs text-gray-500">Total</p>
            </div>
            
            {/* Sent */}
            <div className="flex flex-col items-center text-center border-l border-gray-200">
              <p className="text-lg font-bold text-gray-900 mb-1">
                {isLoading ? '...' : referralCounts.sent.toLocaleString()}
              </p>
              <p className="text-xs text-gray-500">Sent</p>
            </div>
            
            {/* Received */}
            <div className="flex flex-col items-center text-center border-l border-gray-200">
              <p className="text-lg font-bold text-gray-900 mb-1">
                {isLoading ? '...' : referralCounts.received.toLocaleString()}
              </p>
              <p className="text-xs text-gray-500">Received</p>
            </div>
          </div>
        </div>

        {/* Only show Subscription and Payment Method cards for specialists */}
        {doctor?.planType === 'specialist' && (
          <>
            {/* Subscription Card */}
            <div className="bg-white rounded-lg shadow-md p-4">
              <h3 className="text-gray-600 text-xs font-medium mb-1">
                Subscription
              </h3>
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <FaTrophy className={`w-4 h-4 ${subscriptionInfo.isActive ? 'text-green-500' : 'text-gray-400'}`} />
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    subscriptionInfo.isActive
                      ? 'bg-green-100 text-green-800'
                      : 'bg-yellow-100 text-yellow-800'
                  }`}>
                    {subscriptionInfo.status}
                  </span>
                </div>
                {!subscriptionInfo.isActive ? (
                  <Link href="/subscription">
                    <button className="bg-blue-500 hover:bg-blue-600 text-white px-3 py-1 rounded-md text-xs font-medium transition-colors">
                      Upgrade
                    </button>
                  </Link>
                ) : (
                  <button 
                    disabled 
                    className="bg-gray-300 text-gray-500 px-3 py-1 rounded-md text-xs font-medium cursor-not-allowed"
                  >
                    Upgrade
                  </button>
                )}
              </div>
              {subscriptionInfo.isActive && (
                <p className="text-gray-500 text-xs text-right text-wrap mt-2">For cancellation, please contact support</p>
              )}
            </div>

            {/* Payment Method Card */}
            <div className="bg-white rounded-lg shadow-md p-4">
              <h3 className="text-gray-600 text-xs font-medium mb-1">
                Payment Method
              </h3>
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <FaCreditCard className="w-4 h-4 text-gray-400" />
                  <span className="text-gray-500 text-xs">No payment detail yet</span>
                </div>
                <button className="bg-transparent border border-blue-500 hover:bg-blue-50 text-blue-500 px-3 py-1 rounded-md text-xs font-medium transition-colors">
                  Coming soon
                </button>
              </div>
            </div>
          </>
        )}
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
              Update your professional details, contact information and
              locations.
            </p>
            <Link href="/dashboard">
              <button className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-md text-sm font-medium transition-colors ml-4 shrink-0">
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
              Manage security - Change Password.
            </p>
            <button
              onClick={() => setChangePasswordOpen(true)}
              className="bg-transparent border border-gray-400 hover:bg-gray-100 text-gray-700 px-4 py-2 rounded-md text-sm font-medium transition-colors ml-4 shrink-0"
            >
              Manage Account
            </button>
          </div>
        </div>
      </div>

      {/* Change Password Modal */}
      <ChangePasswordModal
        isOpen={isChangePasswordOpen}
        onClose={() => setChangePasswordOpen(false)}
      />

      <div className="bg-white rounded-lg shadow-md p-4">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-gray-900 text-md font-medium">
            Verified Documents
          </h2>
          <span
            className={`px-2 py-1 rounded-full text-xs font-medium 
    ${
      doctor?.status === "approved"
        ? "bg-green-100 text-green-800"
        : "bg-yellow-100 text-yellow-800"
    }`}
          >
            {doctor?.status === "approved" ? "Approved" : "Pending"}
          </span>
        </div>

        {/* Hidden file inputs */}
        <input
          type="file"
          ref={fileInputRefs.practiceLicense}
          onChange={(e) => handleFileChange(e, "practiceLicense")}
          accept=".pdf"
          className="hidden"
        />
        <input
          type="file"
          ref={fileInputRefs.medicalCertificate}
          onChange={(e) => handleFileChange(e, "medicalCertificate")}
          accept=".pdf"
          className="hidden"
        />
        <input
          type="file"
          ref={fileInputRefs.identityProof}
          onChange={(e) => handleFileChange(e, "identityProof")}
          accept=".pdf"
          className="hidden"
        />

        {/* Document Items */}
        {/* Practice License */}
        <div className="flex items-center justify-between bg-blue-50 p-3 rounded-md mb-2">
          <div>
            <h4 className="text-gray-900 text-sm font-medium">
              Practice License
            </h4>
            <p className="text-gray-600 text-xs">
              Upload your valid practice license
            </p>
          </div>
          <div className="flex gap-2">
            {!hasDocument("practiceLicense") && (
              <button
                onClick={() => handleUploadClick("practiceLicense")}
                disabled={uploading.practiceLicense}
                className="flex items-center gap-2 bg-transparent border border-blue-500 text-blue-500 hover:bg-blue-50 px-3 py-1 rounded-md text-xs font-medium transition-colors disabled:opacity-50"
              >
                {uploading.practiceLicense ? (
                  <>
                    <FaSpinner className="w-3 h-3 animate-spin" />
                    Uploading...
                  </>
                ) : (
                  <>
                    <FaUpload className="w-3 h-3" />
                    Upload
                  </>
                )}
              </button>
            )}
            {hasDocument("practiceLicense") && (
              <a
                href={doctor?.documents?.practiceLicense}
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
        <div className="flex items-center justify-between bg-blue-50 p-3 rounded-md mb-2">
          <div>
            <h4 className="text-gray-900 text-sm font-medium">
              Medical Certificate
            </h4>
            <p className="text-gray-600 text-xs">
              Submit your recent medical certificate
            </p>
          </div>
          <div className="flex gap-2">
            {!hasDocument("medicalCertificate") && (
              <button
                onClick={() => handleUploadClick("medicalCertificate")}
                disabled={uploading.medicalCertificate}
                className="flex items-center gap-2 bg-transparent border border-blue-500 text-blue-500 hover:bg-blue-50 px-3 py-1 rounded-md text-xs font-medium transition-colors disabled:opacity-50"
              >
                {uploading.medicalCertificate ? (
                  <>
                    <FaSpinner className="w-3 h-3 animate-spin" />
                    Uploading...
                  </>
                ) : (
                  <>
                    <FaUpload className="w-3 h-3" />
                    Upload
                  </>
                )}
              </button>
            )}
            {hasDocument("medicalCertificate") && (
              <a
                href={doctor?.documents?.medicalCertificate}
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
            {!hasDocument("identityProof") && (
              <button
                onClick={() => handleUploadClick("identityProof")}
                disabled={uploading.identityProof}
                className="flex items-center gap-2 bg-transparent border border-blue-500 text-blue-500 hover:bg-blue-50 px-3 py-1 rounded-md text-xs font-medium transition-colors disabled:opacity-50"
              >
                {uploading.identityProof ? (
                  <>
                    <FaSpinner className="w-3 h-3 animate-spin" />
                    Uploading...
                  </>
                ) : (
                  <>
                    <FaUpload className="w-3 h-3" />
                    Upload
                  </>
                )}
              </button>
            )}
            {hasDocument("identityProof") && (
              <a
                href={doctor?.documents?.identityProof}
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

        <p className="text-gray-600 text-xs mt-3">
          Your documents are under review. This usually takes up to 48 hours.
        </p>
      </div>
    </div>
  );
};

export default DoctorDashboard;








