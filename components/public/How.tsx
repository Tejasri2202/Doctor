import React from "react";

const How = () => {
  return (
    <section id="howitworks" className="relative">
      {/* Subtle blue gradient background */}
      <div className="absolute inset-0 bg-gradient-to-br from-blue-50/30 to-white/50 -z-10"></div>

      <div className="w-full px-4 sm:px-6 md:px-8 lg:px-10 py-16">
        <div className="flex flex-col lg:flex-row items-center gap-0">
          {/* Left - Square Image */}
          <div className="relative w-full lg:w-[48%] flex justify-center lg:justify-start">
            <div className="relative">
              <img
                src="/img/doctor-image.png"
                alt="Doctor referral"
                className="w-[900px] h-[515px] object-cover rounded-lg shadow-lg"
                //className="w-full max-w-[900px] h-auto aspect-square object-cover rounded-lg shadow-lg"
              />
              {/* Decorative elements */}
              <div className="absolute -bottom-6 -left-6 w-24 h-24 rounded-full bg-blue-200/30 blur-xl"></div>
              <div className="absolute -top-6 -right-6 w-32 h-32 rounded-full bg-blue-100/40 blur-xl"></div>
            </div>
          </div>

          {/* Right - Content */}
          <div className="w-full lg:w-[52%] lg:pl-4 space-y-10">
            <div className="text-center lg:text-left">
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-gray-900 mb-4">
                How It Works
              </h2>
              <p className="text-lg text-gray-600 max-w-lg lg:max-w-none mx-auto lg:mx-0">
                A simple process for doctors to refer patients to trusted
                specialists: faster, smarter, and with clarity.
              </p>
            </div>

            {/* Cards Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {[
                {
                  icon: (
                    <svg
                      className="w-6 h-6"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M5 13l4 4L19 7"
                      />
                    </svg>
                  ),
                  title: "Search for Specialists",
                  desc: "Browse qualified doctors by specialty, experience, and location.",
                },
                {
                  icon: (
                    <svg
                      className="w-6 h-6"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M8 7V3m8 4V3m-9 4h10a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2z"
                      />
                    </svg>
                  ),
                  title: "Submit a Referral",
                  desc: "Provide patient details and select the best match for referral.",
                },
                {
                  icon: (
                    <svg
                      className="w-6 h-6"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M12 8v4l3 3m6-3a9 9 0 1 1-18 0 9 9 0 0 1 18 0z"
                      />
                    </svg>
                  ),
                  title: "Receive Confirmation",
                  desc: "Get notified when the receiving doctor accepts the referral.",
                },
                {
                  icon: (
                    <svg
                      className="w-6 h-6"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M9 17v-2a4 4 0 0 1 6 0v2m-3-6a4 4 0 1 0 0-8 4 4 0 0 0 0 8z"
                      />
                    </svg>
                  ),
                  title: "Track Referral Progress",
                  desc: "Stay updated on appointment status and treatment feedback.",
                },
              ].map((item, index) => (
                <div
                  key={index}
                  className="group p-6 bg-white/90 backdrop-blur-sm rounded-xl border border-gray-200/60 hover:border-blue-200 transition-all duration-300 hover:-translate-y-1 shadow-sm hover:shadow-md h-full"
                >
                  <div className="flex items-start gap-4 h-full">
                    <div className="bg-gradient-to-br from-blue-100 to-blue-50 p-3 rounded-lg group-hover:from-blue-200 group-hover:to-blue-100 transition-all duration-300">
                      {item.icon}
                    </div>
                    <div>
                      <h4 className="font-semibold text-lg text-gray-800 mb-2">
                        {item.title}
                      </h4>
                      <p className="text-gray-600 text-sm leading-relaxed">
                        {item.desc}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default How;
