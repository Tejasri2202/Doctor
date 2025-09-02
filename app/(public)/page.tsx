"use client";

import BlogList from "@components/common/BlogList";
import ContactUs from "@components/public/ContactUs";
import DoctorCard from "@components/public/DoctorCard";
import FAQ from "@components/public/FAQ";
import Hero from "@components/public/Hero";
import How from "@components/public/How";
import SpecialtyCard from "@components/public/SpecialityCard";
import TestimonialCard from "@components/public/TestimonialCard";
import TopSpecialists from "@components/public/TopSpecialists";
import { useEffect, useState } from "react";
import { FaStethoscope } from "react-icons/fa";
import { getAllBlogs } from "service/apiService";

export default function Home() {
  const [blog, setBlog] = useState<any[]>([]);
  useEffect(() => {
    const fetchBlogs = async () => {
      try {
        const response = await getAllBlogs();
        setBlog(response.blogs);
      } catch (err) {
      } finally {
      }
    };
    fetchBlogs();
  }, []);
  return (
    <div className="bg-white">
      <Hero />
      <div className="px-4 md:px-8">
        <div className="max-w-7xl mx-auto mb-8 flex justify-center">
          <div className="bg-blue-50 border border-blue-200 rounded-full px-6 py-3 inline-flex items-center gap-2">
            <FaStethoscope className="text-blue-600" />
            <p className="text-blue-600 font-medium text-lg">Medical Blog</p>
          </div>
        </div>
        <BlogList blogs={blog} />
      </div>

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
