// Replace the existing DoctorCard with this higher contrast version
import Image from "next/image";
import Link from "next/link";
import {
  FaStar,
  FaRegStar,
  FaMapMarkerAlt,
  FaGraduationCap,
  FaLanguage,
} from "react-icons/fa";

export default function DoctorCard({
  doctor,
  showFullDetails = false,
}: {
  doctor: {
    id: number;
    name: string;
    specialty: string;
    experience: number;
    image: string;
    rating?: number;
    bio?: string;
    education?: string;
    languages?: string[];
  };
  showFullDetails?: boolean;
}) {
  const renderRating = (rating: number = 0) => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 >= 0.5;

    for (let i = 1; i <= 5; i++) {
      if (i <= fullStars) {
        stars.push(<FaStar key={i} className="text-yellow-500" />);
      } else if (i === fullStars + 1 && hasHalfStar) {
        stars.push(<FaStar key={i} className="text-yellow-500" />);
      } else {
        stars.push(<FaRegStar key={i} className="text-yellow-500" />);
      }
    }

    return (
      <div className="flex items-center">
        {stars}
        <span className="ml-2 text-gray-700">{rating}</span>
      </div>
    );
  };

  return (
    <div
      className={`bg-white rounded-lg shadow-md overflow-hidden border border-gray-200 hover:shadow-lg transition-shadow ${
        showFullDetails ? "" : "h-full"
      }`}
    >
      <div className="relative h-48 bg-gray-100">
        {doctor.image && (
          <Image
            src={doctor.image}
            alt={doctor.name}
            fill
            className="object-cover"
          />
        )}
      </div>
      <div className="p-6">
        <h3 className="text-xl font-bold mb-1 text-gray-900">{doctor.name}</h3>
        <p className="text-blue-600 font-medium mb-2">{doctor.specialty}</p>
        <p className="text-gray-700 mb-3">
          {doctor.experience}+ years experience
        </p>

        {doctor.rating && renderRating(doctor.rating)}

        {showFullDetails && (
          <div className="mt-4 space-y-4 text-gray-800">
            {doctor.bio && (
              <div>
                <h4 className="font-semibold mb-1 text-gray-900">About</h4>
                <p>{doctor.bio}</p>
              </div>
            )}

            {doctor.education && (
              <div className="flex items-start space-x-2">
                <FaGraduationCap className="mt-1 text-gray-600" />
                <p>{doctor.education}</p>
              </div>
            )}

            {doctor.languages && doctor.languages.length > 0 && (
              <div className="flex items-start space-x-2">
                <FaLanguage className="mt-1 text-gray-600" />
                <p>Speaks: {doctor.languages.join(", ")}</p>
              </div>
            )}

            <div className="flex items-start space-x-2">
              <FaMapMarkerAlt className="mt-1 text-gray-600" />
              <p>Main Hospital Campus</p>
            </div>
          </div>
        )}

        <Link
          href={`/doctors/book?doctorId=${doctor.id}`}
          className={`mt-4 inline-block ${
            showFullDetails ? "w-full" : ""
          } bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded transition text-center font-medium`}
        >
          {showFullDetails ? "Book Appointment" : "View Profile"}
        </Link>
      </div>
    </div>
  );
}
