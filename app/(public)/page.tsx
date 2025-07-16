import ContactUs from "@components/public/ContactUs";
import DoctorCard from "@components/public/DoctorCard";
import FAQ from "@components/public/FAQ";
import Hero from "@components/public/Hero";
import SpecialtyCard from "@components/public/SpecialityCard";
import TestimonialCard from "@components/public/TestimonialCard";
import TopSpecialists from "@components/public/TopSpecialists";

// Sample data - replace with real data from your backend

const featuredDoctors = [
  {
    id: 1,
    name: "Dr. Chandrashekhar Uppin",
    specialty: "Cardiology",
    experience: 12,
    image:
      "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?q=80&w=870&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    rating: 4.9,
  },
  {
    id: 2,
    name: "Dr. Michael Chen",
    specialty: "Orthopedics",
    experience: 8,
    image:
      "https://images.unsplash.com/photo-1666214280465-a40313304801?q=80&w=870&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    rating: 4.8,
  },
  {
    id: 3,
    name: "Dr. Emily Wilson",
    specialty: "Pediatrics",
    experience: 5,
    image:
      "https://images.unsplash.com/photo-1527613426441-4da17471b66d?q=80&w=852&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    rating: 4.7,
  },
];

const testimonials = [
  {
    id: 1,
    name: "Robert Johnson",
    role: "Cardiology Patient",
    content:
      "The cardiologist I found through this portal was incredibly knowledgeable and took the time to explain everything to me.",
    rating: 5,
  },
  {
    id: 2,
    name: "Maria Garcia",
    role: "Pediatrics Patient",
    content:
      "My kids love their pediatrician. Booking appointments is so easy through this system.",
    rating: 5,
  },
  {
    id: 3,
    name: "James Wilson",
    role: "Orthopedics Patient",
    content:
      "After my sports injury, I was able to quickly find a specialist who helped me recover fully.",
    rating: 4,
  },
];

const stats = [
  { value: "200+", label: "Qualified Doctors" },
  { value: "50+", label: "Specialties" },
  { value: "10,000+", label: "Patients Served" },
  { value: "98%", label: "Satisfaction Rate" },
];

export default function Home() {
  return (
    <div className="bg-white">
      <Hero />
      <SpecialtyCard />
      <TopSpecialists />
      {/* How It Works */}
      <section id="howitworks" className="py-20 bg-white">
        <div className="container mx-auto px-4 flex flex-col md:flex-row items-center gap-16">
          {/* Left - Bigger Circular Background and Image */}
          <div className="relative w-full md:w-1/2 flex justify-center">
            <div className="w-96 h-96 bg-blue-100 rounded-full flex items-center justify-center relative">
              <img
                src="/img/doctor-image.png"
                alt="Healthcare consultation"
                className="w-80 h-80 object-cover rounded-full shadow-xl"
              />
            </div>
          </div>

          {/* Right - Text + Cards */}
          <div className="w-full md:w-1/2">
            <h2 className="text-4xl font-bold mb-4">How It Works</h2>
            <p className="text-gray-600 mb-10 text-lg">
              Experience seamless healthcare access in just a few simple steps.
            </p>

            {/* Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {/* Card 1 */}
              <div className="flex items-start p-4 bg-gray-50 rounded-xl shadow-sm">
                <div className="bg-blue-100 p-3 rounded-full mr-4">
                  <svg
                    className="w-6 h-6 text-blue-600"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    viewBox="0 0 24 24"
                  >
                    <path d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <div>
                  <h4 className="font-semibold text-lg mb-1">Find a Doctor</h4>
                  <p className="text-sm text-gray-600">
                    Explore our network of trusted healthcare professionals.
                  </p>
                </div>
              </div>

              {/* Card 2 */}
              <div className="flex items-start p-4 bg-gray-50 rounded-xl shadow-sm">
                <div className="bg-blue-100 p-3 rounded-full mr-4">
                  <svg
                    className="w-6 h-6 text-blue-600"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    viewBox="0 0 24 24"
                  >
                    <path d="M8 7V3m8 4V3m-9 4h10a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2z" />
                  </svg>
                </div>
                <div>
                  <h4 className="font-semibold text-lg mb-1">
                    Book Appointment
                  </h4>
                  <p className="text-sm text-gray-600">
                    Schedule visits at your convenience, virtually or in-person.
                  </p>
                </div>
              </div>

              {/* Card 3 */}
              <div className="flex items-start p-4 bg-gray-50 rounded-xl shadow-sm">
                <div className="bg-blue-100 p-3 rounded-full mr-4">
                  <svg
                    className="w-6 h-6 text-blue-600"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    viewBox="0 0 24 24"
                  >
                    <path d="M12 8v4l3 3m6-3a9 9 0 1 1-18 0 9 9 0 0 1 18 0z" />
                  </svg>
                </div>
                <div>
                  <h4 className="font-semibold text-lg mb-1">Get Reminders</h4>
                  <p className="text-sm text-gray-600">
                    Stay on track with notifications and reminders.
                  </p>
                </div>
              </div>

              {/* Card 4 */}
              <div className="flex items-start p-4 bg-gray-50 rounded-xl shadow-sm">
                <div className="bg-blue-100 p-3 rounded-full mr-4">
                  <svg
                    className="w-6 h-6 text-blue-600"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    viewBox="0 0 24 24"
                  >
                    <path d="M9 17v-2a4 4 0 0 1 6 0v2m-3-6a4 4 0 1 0 0-8 4 4 0 0 0 0 8z" />
                  </svg>
                </div>
                <div>
                  <h4 className="font-semibold text-lg mb-1">Get Treated</h4>
                  <p className="text-sm text-gray-600">
                    Access expert care when and where you need it.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* <section className="py-16 bg-blue-50">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold mb-12 text-center">
            Patient Stories
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {testimonials.map((testimonial) => (
              <TestimonialCard key={testimonial.id} testimonial={testimonial} />
            ))}
          </div>
        </div>
      </section>


      <section id="booking" className="py-16 bg-white">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto bg-blue-600 text-white rounded-xl p-8 md:p-12 text-center">
            <h2 className="text-2xl md:text-3xl font-bold mb-4">
              Ready to Book an Appointment?
            </h2>
            <p className="mb-6">
              Find the right specialist and schedule your visit today
            </p>
            <a
              href="#doctors"
              className="inline-block bg-white text-blue-600 px-6 py-3 rounded-lg font-medium hover:bg-blue-50 transition"
            >
              Find a Doctor
            </a>
          </div>
        </div>
      </section> */}

      <FAQ />

      <ContactUs />
    </div>
  );
}
