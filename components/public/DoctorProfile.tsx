"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import {
  FaMapMarkerAlt,
  FaPhone,
  FaEnvelope,
  FaStethoscope,
  FaArrowLeft,
  FaCalendarAlt,
  FaClock,
  FaGraduationCap,
  FaBriefcase,
  FaInstagram,
  FaFacebook,
  FaLinkedin,
  FaTimes,
  FaCheckCircle,
  FaTimesCircle,
  FaFilePdf,
  FaEye,
  FaBookOpen,
} from "react-icons/fa";

import ImageGallerySlider from "@components/public/ImageGallerySlider";
import BlogList from "@components/common/BlogList";
import DirectReferModal from "@components/common/DirectReferModal";
import { useDoctorStore } from "@stores/doctorStore";
import ChatScreen from "@components/common/ChatScreen";
import DoctorLoginModal from "@components/public/DoctorLoginModal";
import { getSpecificDoctor, updateDoctorStatus } from "service/apiService";
import { useChatWidgetStore } from "@stores/chatWidgetStore"; // Add this import

interface Location {
  address: string;
  city: string;
  country: string;
  state: string;
  zipcode: string;
  createdAt: string;
  _id: string;
}

interface BlogItem {
  _id: string;
  title: string;
  subtitle: string;
  readTime: string;
  tags?: string[];
  createdAt?: string;
  viewCount?: number;
  doctorId: string;
}

interface TimeSlot {
  startTime: string;
  endTime: string;
  location: string;
}

interface DaySchedule {
  day: string;
  timeSlots: TimeSlot[];
  isAvailable: boolean;
}

interface GalleryItem {
  imageUrl: string;
  videoUrl: string;
  title: string;
  subtitle: string;
}

interface DoctorDocuments {
  practiceLicense?: string;
  medicalCertificate?: string;
  identityProof?: string;
}

interface Doctor {
  _id: string;
  id: string;
  firstName: string;
  lastName: string;
  gender: string;
  email: string;
  phone: string;
  clinicPhone: string;
  specialty: string;
  bio?: string;
  isSubscribed?: boolean;
  image: string;
  locations: Location[];
  qualification?: string;
  experience?: number;
  socials?: {
    instagram?: string;
    facebook?: string;
    linkedin?: string;
  };
  schedule?: DaySchedule[];
  createdAt: string;
  updatedAt: string;
  gallery: GalleryItem[];
  blog: BlogItem[];
  status: "pending" | "approved" | "rejected";
  documents?: DoctorDocuments;
  planType?: string;
  referrals?: any[];
}

interface DoctorProfileProps {
  doctorId: string;
  isAdmin?: boolean;
}

const DoctorProfile: React.FC<DoctorProfileProps> = ({
  doctorId,
  isAdmin = false,
}) => {
  const router = useRouter();
  const [isReferModalOpen, setIsReferModalOpen] = useState(false);
  const [isChatModalOpen, setIsChatModalOpen] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [doctor, setDoctor] = useState<Doctor | null>(null);
  const [blog, setBlog] = useState<BlogItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const doctorLoggedIn = useDoctorStore((state) => state.doctor);
  const setWidgetVisibility = useChatWidgetStore(
    (state) => state.setWidgetVisibility
  ); // Add this line

  useEffect(() => {
    const fetchDoctor = async () => {
      try {
        setLoading(true);
        const response = await getSpecificDoctor(doctorId);
        setDoctor(response.doctor);
        setBlog(response.blogs);
        console.log(response);
      } catch (err) {
        console.error("Error fetching doctor:", err);
        setError("Failed to load doctor profile");
      } finally {
        setLoading(false);
      }
    };

    if (doctorId) {
      fetchDoctor();
    }
  }, [doctorId]);

  const handleMessageClick = () => {
    if (!doctorLoggedIn) {
      setShowLoginModal(true);
      return;
    }
    setIsChatModalOpen(true);
    setWidgetVisibility(false); // Hide the chat widget button
  };

  const handleReferClick = () => {
    if (!doctorLoggedIn) {
      setShowLoginModal(true);
      return;
    }
    setIsReferModalOpen(true);
  };

  const handleLoginSuccess = () => {
    setShowLoginModal(false);
    setIsChatModalOpen(true);
  };

  const handleApproveDoctor = async () => {
    try {
      await updateDoctorStatus(doctorId, "approved");
      setDoctor((prev) => (prev ? { ...prev, status: "approved" } : null));
      alert("Doctor approved successfully");
    } catch (error) {
      console.error("Error approving doctor:", error);
      alert("Failed to approve doctor");
    }
  };

  const handleRejectDoctor = async () => {
    try {
      await updateDoctorStatus(doctorId, "approved");
      setDoctor((prev) => (prev ? { ...prev, status: "approved" } : null));
      alert("Doctor rejected successfully");
    } catch (error) {
      console.error("Error rejecting doctor:", error);
      alert("Failed to reject doctor");
    }
  };

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      pending: {
        color: "bg-yellow-100 text-yellow-800",
        icon: FaClock,
        text: "Pending Approval",
      },
      approved: {
        color: "bg-green-100 text-green-800",
        icon: FaCheckCircle,
        text: "Approved",
      },
      rejected: {
        color: "bg-red-100 text-red-800",
        icon: FaTimesCircle,
        text: "Rejected",
      },
    };

    const config =
      statusConfig[status as keyof typeof statusConfig] || statusConfig.pending;
    const IconComponent = config.icon;

    return (
      <span
        className={`px-3 py-1 rounded-full text-sm font-medium flex items-center gap-2 ${config.color}`}
      >
        <IconComponent />
        {config.text}
      </span>
    );
  };

  const renderDocumentLink = (title: string, url?: string) => {
    if (!url) return null;

    return (
      <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
        <div className="flex items-center gap-3">
          <FaFilePdf className="text-red-500 text-xl" />
          <span className="text-gray-700 font-medium">{title}</span>
        </div>
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="px-3 py-1 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2 text-sm"
        >
          <FaEye />
          View
        </a>
      </div>
    );
  };

  const formatDayName = (day: string) => {
    return day.charAt(0).toUpperCase() + day.slice(1);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading doctor profile...</p>
        </div>
      </div>
    );
  }

  if (error || !doctor) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            Doctor Not Found
          </h2>
          <p className="text-gray-600 mb-6">
            {error || "The doctor profile you're looking for doesn't exist."}
          </p>
          <button
            onClick={() => router.back()}
            className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition duration-200"
          >
            <FaArrowLeft className="mr-2" />
            Back
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white px-2 py-6 sm:px-4 lg:px-6">
      <div className="max-w-6xl mx-auto">
        {/* Header Section */}
        <div className="bg-white rounded-2xl shadow-lg overflow-hidden mb-8 p-6 md:flex md:items-stretch">
          {/* Image */}
          <div className="md:w-1/3 mb-6 md:mb-0 flex-shrink-0">
            <div className="relative w-full h-full min-h-[320px] rounded-xl overflow-hidden">
              <Image
                src={doctor.image}
                alt={doctor.firstName}
                fill
                className="object-cover"
              />
            </div>
          </div>

          {/* Info Section */}
          <div className="md:w-2/3 md:pl-10 flex flex-col justify-between">
            <div className="space-y-4">
              <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3 flex-wrap">
                <FaStethoscope className="text-blue-600" />
                <span>
                  Dr. {doctor.firstName} {doctor.lastName}
                </span>
                {isAdmin && getStatusBadge(doctor.status)}
              </h1>

              <div className="flex items-center text-blue-600 text-lg font-medium">
                <FaStethoscope className="mr-2" />
                {doctor.specialty?.trim() || "General Doctor"}
              </div>

              <div className="flex items-center text-gray-700">
                <FaMapMarkerAlt className="mr-2 text-blue-600" />
                {doctor.locations?.[0]
                  ? `${doctor.locations[0].city}, ${doctor.locations[0].state}`
                  : "Location not available"}
              </div>

              {doctor.email && doctor.email.trim() !== "" && (
                <div className="flex items-center text-gray-700">
                  <FaEnvelope className="mr-2 text-blue-600" />
                  {doctor.email}
                </div>
              )}

              {doctor.planType === "specialist" && (
                <div className="flex items-center text-gray-700">
                  <FaPhone className="mr-2 text-blue-600   transform -scale-x-100" />
                  {doctor.clinicPhone?.trim() || "Not available"}
                </div>
              )}

              {/* {doctor.planType === "specialist" && doctor.qualification && ( */}
              <div className="flex items-center text-gray-700">
                <FaGraduationCap className="mr-2 text-blue-600" />
                {doctor.qualification}
              </div>
              {/* )} */}

              {doctor.planType === "specialist" &&
                doctor.experience !== undefined &&
                doctor.experience !== null && (
                  <div className="flex items-center text-gray-700">
                    <FaBriefcase className="mr-2 text-blue-600" />
                    {doctor.experience}{" "}
                    {doctor.experience === 1 ? "year" : "years"} of experience
                  </div>
                )}
            </div>

            {/* Buttons - Only show if not admin */}
            <div className="mt-6 flex gap-4">
              {isAdmin ? (
                <>
                  {doctor.status === "pending" && (
                    <>
                      <button
                        onClick={handleApproveDoctor}
                        className="flex-1 bg-green-600 text-white py-3 px-6 rounded-lg font-medium hover:bg-green-700 transition duration-200 flex items-center justify-center"
                      >
                        <FaCheckCircle className="mr-2" />
                        Approve
                      </button>
                      <button
                        onClick={handleRejectDoctor}
                        className="flex-1 bg-red-600 text-white py-3 px-6 rounded-lg font-medium hover:bg-red-700 transition duration-200 flex items-center justify-center"
                      >
                        <FaTimesCircle className="mr-2" />
                        Reject
                      </button>
                    </>
                  )}
                </>
              ) : (
                <>
                  <button
                    onClick={handleMessageClick}
                    className="flex-1 bg-green-600 text-white py-3 px-6 rounded-lg font-medium hover:bg-green-700 transition duration-200 flex items-center justify-center"
                  >
                    <FaEnvelope className="mr-2" />
                    Message
                  </button>
                  {doctor?.specialty && doctor?.isSubscribed && (
                    <button
                      onClick={handleReferClick}
                      className="flex-1 bg-blue-600 text-white py-3 px-6 rounded-lg font-medium hover:bg-blue-700 transition duration-200 flex items-center justify-center"
                    >
                      <FaCalendarAlt className="mr-2" />
                      Refer Patient
                    </button>
                  )}
                </>
              )}
            </div>
          </div>
        </div>

        {/* Admin Documents Section */}
        {isAdmin && doctor.documents && (
          <div className="bg-white rounded-2xl shadow-lg p-6 mb-8">
            <h3 className="text-xl font-semibold text-gray-900 mb-4">
              Doctor Documents
            </h3>
            <div className="space-y-3">
              {renderDocumentLink(
                "Practice License",
                doctor.documents.practiceLicense
              )}
              {renderDocumentLink(
                "Medical Certificate",
                doctor.documents.medicalCertificate
              )}
              {renderDocumentLink(
                "Identity Proof",
                doctor.documents.identityProof
              )}

              {!doctor.documents.practiceLicense &&
                !doctor.documents.medicalCertificate &&
                !doctor.documents.identityProof && (
                  <p className="text-gray-500 text-center py-4">
                    No documents uploaded yet.
                  </p>
                )}
            </div>
          </div>
        )}

        {/* Bio & Locations Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Bio */}
          {doctor.bio && (
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <h3 className="text-xl font-semibold text-gray-900 mb-4">
                About Dr. {doctor.firstName} {doctor.lastName}
              </h3>
              <p className="text-gray-600 leading-relaxed">{doctor.bio}</p>
            </div>
          )}

          {/* Practice Locations */}
          {doctor.locations && doctor.locations.length > 0 && (
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <h4 className="text-sm font-bold text-gray-900 mb-4 flex items-center">
                Practice Locations
              </h4>
              <div className="space-y-3">
                {doctor.locations.map((location, index) => (
                  <div
                    key={location._id || index}
                    className="flex items-center p-3 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    <FaMapMarkerAlt className="mr-3 text-blue-500 flex-shrink-0" />
                    <p className="text-gray-700">
                      {location.address && (
                        <span className="font-medium">
                          {location.address},{" "}
                        </span>
                      )}
                      {location.city}
                      {location.state ? `, ${location.state}` : ""}
                      {location.zipcode ? ` ${location.zipcode}` : ""}
                      {location.country ? `, ${location.country}` : ""}
                    </p>
                  </div>
                ))}
              </div>

              {doctor.socials && Object.keys(doctor.socials).length > 0 && (
                <div className="mt-2 pt-2 border-t border-gray-100">
                  <h4 className="text-sm font-bold text-gray-900 mb-3">
                    Connect
                  </h4>
                  <div className="flex space-x-4">
                    {doctor.socials.instagram && (
                      <a
                        href={doctor.socials.instagram}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-pink-600 hover:text-pink-700 transition-colors"
                        aria-label="Instagram"
                      >
                        <FaInstagram className="text-xl" />
                      </a>
                    )}
                    {doctor.socials.facebook && (
                      <a
                        href={doctor.socials.facebook}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 hover:text-blue-700 transition-colors"
                        aria-label="Facebook"
                      >
                        <FaFacebook className="text-xl" />
                      </a>
                    )}
                    {doctor.socials.linkedin && (
                      <a
                        href={doctor.socials.linkedin}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-800 hover:text-blue-900 transition-colors"
                        aria-label="LinkedIn"
                      >
                        <FaLinkedin className="text-xl" />
                      </a>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Weekly Schedule */}
        <div className="bg-white rounded-2xl shadow-lg overflow-hidden mt-6">
          <div className="p-6">
            <h3 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
              <FaCalendarAlt className="mr-2 text-blue-600" />
              Weekly Schedule
            </h3>

            <div className="space-y-4">
              {doctor.schedule &&
              doctor.schedule.some(
                (day) =>
                  day.isAvailable && day.timeSlots && day.timeSlots.length > 0
              ) ? (
                doctor.schedule
                  .filter(
                    (day) =>
                      day.isAvailable &&
                      day.timeSlots &&
                      day.timeSlots.length > 0
                  )
                  .map((daySchedule) => (
                    <div
                      key={daySchedule.day}
                      className="bg-blue-50 rounded-xl p-4 border border-blue-100"
                    >
                      {/* Day Header */}
                      <div className="flex items-center mb-3">
                        <div className="text-blue-800 font-semibold text-lg capitalize">
                          {formatDayName(daySchedule.day)}
                        </div>
                      </div>

                      {/* Time Slots */}
                      <div className="space-y-3">
                        {daySchedule.timeSlots.map((timeSlot, index) => (
                          <div
                            key={index}
                            className="flex justify-between items-center bg-white p-3 rounded-lg border border-blue-100"
                          >
                            <div className="flex items-center text-blue-700">
                              <FaClock className="mr-2 text-blue-500" />
                              <span className="font-medium">
                                {timeSlot.startTime} - {timeSlot.endTime}
                              </span>
                            </div>
                            <div className="text-blue-600 flex items-center">
                              <FaMapMarkerAlt className="mr-2 text-blue-500" />
                              <span className="font-medium">
                                {timeSlot.location}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))
              ) : (
                <div className="bg-yellow-50 text-yellow-800 border border-yellow-200 rounded-lg p-6 text-center shadow-sm">
                  <p className="text-base font-semibold mb-1">
                    No Weekly Schedule Assigned
                  </p>
                  <p className="text-sm text-yellow-700">
                    This doctor has not added their availability yet. Please
                    check back later.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Gallery and Blog  */}
        {doctor.gallery && doctor.gallery.length > 0 && (
          <div className="mt-8 mb-5">
            <ImageGallerySlider gal={doctor.gallery} />
          </div>
        )}
        {doctor?.specialty && (
          <>
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mt-4 box-shadow">
              <h2 className="text-lg font-semibold flex items-center gap-2 mb-2">
                <FaBookOpen className="text-blue-500" />
                Medical Blog
              </h2>

              <BlogList blogs={blog} />
            </div>
          </>
        )}
      </div>

      {/* Modals - Only show if not admin */}
      {!isAdmin && (
        <>
          {isReferModalOpen && (
            <DirectReferModal
              isOpen={isReferModalOpen}
              onClose={() => setIsReferModalOpen(false)}
              senderId={doctorLoggedIn?.id || ""}
              recipient={{
                id: doctorId,
                name: `Dr ${doctor.firstName} ${doctor.lastName}`,
                specialty: doctor.specialty || "General Practitioner",
              }}
            />
          )}

          {isChatModalOpen && (
            <div className="fixed bottom-6 right-6 z-50">
              <div className="w-[360px] h-[580px] bg-white rounded-xl shadow-2xl overflow-hidden border border-gray-100 flex flex-col animate-fade-in">
                <div className="flex justify-between items-center bg-blue-600 text-white p-4">
                  <h3 className="font-semibold text-lg">
                    Chat with Dr. {doctor.firstName} {doctor.lastName}
                  </h3>
                  <button
                    onClick={() => {
                      setIsChatModalOpen(false);
                      setWidgetVisibility(true); // Show the chat widget button again
                    }}
                    className="p-1 rounded-full hover:bg-blue-700 transition-colors"
                  >
                    <FaTimes className="text-xl" />
                  </button>
                </div>
                <div className="flex-1 overflow-hidden">
                  <ChatScreen doctorId={doctorId} />
                </div>
              </div>
            </div>
          )}
        </>
      )}

      {/* Login Modal - Only show if not admin */}
      {!isAdmin && (
        <DoctorLoginModal
          isOpen={showLoginModal}
          onClose={() => setShowLoginModal(false)}
        />
      )}
    </div>
  );
};

export default DoctorProfile;
