import { FaStar, FaRegStar } from "react-icons/fa";

export default function TestimonialCard({
  testimonial,
}: {
  testimonial: {
    id: number;
    name: string;
    role: string;
    content: string;
    rating: number;
  };
}) {
  const renderStars = () => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      stars.push(
        i <= testimonial.rating ? (
          <FaStar key={i} className="text-yellow-500" />
        ) : (
          <FaRegStar key={i} className="text-yellow-500" />
        )
      );
    }
    return stars;
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200">
      <div className="flex items-center mb-4">
        <div className="w-12 h-12 rounded-full bg-gray-100 mr-4 flex items-center justify-center text-lg font-bold text-gray-800">
          {testimonial.name.charAt(0)}
        </div>
        <div>
          <h4 className="font-semibold text-gray-900">{testimonial.name}</h4>
          <p className="text-sm text-gray-600">{testimonial.role}</p>
        </div>
      </div>
      <div className="flex mb-3">{renderStars()}</div>
      <p className="text-gray-800">"{testimonial.content}"</p>
    </div>
  );
}
