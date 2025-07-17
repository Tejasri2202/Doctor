import ContactUs from "@components/public/ContactUs";
import DoctorCard from "@components/public/DoctorCard";
import FAQ from "@components/public/FAQ";
import Hero from "@components/public/Hero";
import How from "@components/public/How";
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
      <How />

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
