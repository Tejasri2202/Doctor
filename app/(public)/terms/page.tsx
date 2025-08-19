import {
  COMPANY_ADDRESS,
  GRIEVANCE_OFFICER,
  SUPPORT_EMAIL,
  SUPPORT_PHONE,
} from "@constants/common";
import React from "react";

const TermsAndConditions = () => {
  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-4xl mx-auto px-6 py-8">
        {/* Terms and Conditions */}
        <div className="mb-16">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              Terms and Conditions of Use
            </h1>
            <h2 className="text-xl text-gray-700 mb-4">
              Doctor Bridge – A Healthcare Professional Networking and Directory
              Platform
            </h2>
            <p className="text-gray-600">Effective Date: 1st, August, 2025</p>
          </div>

          <div className="border-b border-gray-300 mb-8"></div>

          <div className="space-y-8">
            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-4">
                1. Introduction
              </h2>
              <p className="text-gray-700 leading-relaxed mb-4">
                These Terms and Conditions ("Agreement") govern your access to
                and use of the website, platform, and services provided by
                Doctor Bridge ("the Platform", "we", "our", or "us"), a digital
                platform facilitating interaction between verified medical
                professionals, patient referrals, and public access to verified
                medical information.
              </p>
              <p className="text-gray-700 leading-relaxed">
                By accessing, browsing, registering with, or otherwise using
                this Platform, you ("User", "Doctor", "Medical Service
                Provider", or "Visitor") acknowledge that you have read,
                understood, and agree to be legally bound by these Terms and
                Conditions and our Privacy Policy.
              </p>
            </section>

            <div className="border-b border-gray-300"></div>

            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-4">
                2. Scope and Purpose
              </h2>
              <p className="text-gray-700 mb-4">
                Doctor Bridge operates with the following objectives:
              </p>
              <ul className="list-disc ml-6 space-y-2 text-gray-700">
                <li>
                  Enabling professional interaction between registered and
                  verified medical doctors.
                </li>
                <li>
                  Facilitating referral of patients between doctors through
                  secure and authorized channels.
                </li>
                <li>
                  Allowing patients/public to access accurate information about
                  medical practitioners, their clinic locations, schedules, and
                  services.
                </li>
                <li>
                  Providing a digital directory for licensed medical service
                  providers (e.g., diagnostic labs, pharmacies, ambulance
                  operators) to showcase their services.
                </li>
              </ul>
            </section>

            <div className="border-b border-gray-300"></div>

            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-4">
                3. Eligibility
              </h2>
              <div className="mb-4">
                <p className="text-gray-700 font-medium mb-2">
                  3.1. The Platform is strictly intended for use by:
                </p>
                <ul className="list-disc ml-6 space-y-2 text-gray-700">
                  <li>
                    Registered medical practitioners holding a valid degree
                    recognized by the National Medical Commission (NMC) or State
                    Medical Council.
                  </li>
                  <li>
                    Licensed healthcare service providers (including pathology
                    labs, ambulance services, and medical stores) with proper
                    business registration and health licenses.
                  </li>
                  <li>
                    General users above 18 years of age seeking healthcare
                    information.
                  </li>
                </ul>
              </div>
              <p className="text-gray-700">
                <span className="font-medium">3.2.</span> The Platform reserves
                the right to verify the credentials of all users and to accept
                or reject any application for registration without assigning any
                reason.
              </p>
            </section>

            <div className="border-b border-gray-300"></div>

            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-4">
                4. Account Registration and Responsibilities
              </h2>
              <div className="space-y-4">
                <p className="text-gray-700">
                  <span className="font-medium">4.1.</span> All Users shall
                  provide accurate, truthful, and complete information during
                  registration. Submission of fake or forged documents shall
                  result in immediate account suspension and possible legal
                  action.
                </p>
                <div>
                  <p className="text-gray-700 font-medium mb-2">
                    4.2. Users shall be responsible for:
                  </p>
                  <ul className="list-disc ml-6 space-y-2 text-gray-700">
                    <li>
                      Maintaining confidentiality of their login credentials.
                    </li>
                    <li>
                      Ensuring their profile and content are current and
                      accurate.
                    </li>
                    <li>
                      Ensuring compliance with Indian medical and IT laws.
                    </li>
                  </ul>
                </div>
              </div>
            </section>

            <div className="border-b border-gray-300"></div>

            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-4">
                5. Use of the Platform
              </h2>
              <p className="text-gray-700 mb-4">
                Users are permitted to use the Platform solely for:
              </p>
              <ul className="list-disc ml-6 space-y-2 text-gray-700">
                <li>Professional communication among doctors.</li>
                <li>Referring patients to specialists within the Platform.</li>
                <li>
                  Displaying their professional availability, credentials, and
                  clinic information.
                </li>
                <li>
                  Accessing healthcare services listed by verified providers.
                </li>
                <li>
                  Sharing publicly viewable health-related content in accordance
                  with medical ethics and data privacy laws.
                </li>
              </ul>
            </section>

            <div className="border-b border-gray-300"></div>

            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-4">
                6. Prohibited Conduct
              </h2>
              <p className="text-gray-700 mb-4">
                The following actions are strictly prohibited:
              </p>
              <ul className="list-disc ml-6 space-y-2 text-gray-700">
                <li>
                  Sharing of personal health information (PHI), patient history,
                  or diagnostic reports with any third party, including another
                  doctor, without explicit written or digital consent from the
                  patient.
                </li>
                <li>
                  Any activity that violates the provisions of the Indian
                  Medical Council (Professional Conduct, Etiquette and Ethics)
                  Regulations, 2002, and the Telemedicine Practice Guidelines,
                  2020.
                </li>
                <li>
                  Impersonation of a medical professional or use of forged
                  degrees or certifications.
                </li>
                <li>
                  Unauthorized marketing, patient solicitation, or spam
                  communication.
                </li>
                <li>Dissemination of false or misleading information.</li>
                <li>
                  Uploading or distributing content that is obscene, defamatory,
                  offensive, or unlawful.
                </li>
              </ul>
            </section>

            <div className="border-b border-gray-300"></div>

            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-4">
                7. Data Privacy and Consent
              </h2>
              <div className="space-y-4">
                <p className="text-gray-700">
                  <span className="font-medium">7.1.</span> All Users shall
                  comply with the provisions of the Information Technology Act,
                  2000, Digital Personal Data Protection Act, 2023, and
                  applicable rules relating to sensitive personal data or
                  information (SPDI).
                </p>
                <div>
                  <p className="text-gray-700 font-medium mb-2">
                    7.2. Patient data may only be shared under the following
                    conditions:
                  </p>
                  <ul className="list-disc ml-6 space-y-2 text-gray-700">
                    <li>
                      The patient has explicitly authorized such sharing in
                      writing or digitally.
                    </li>
                    <li>
                      The purpose is clearly defined and limited to treatment,
                      referral, or follow-up care.
                    </li>
                    <li>
                      The data is encrypted, secured, and stored in compliance
                      with applicable data protection norms.
                    </li>
                  </ul>
                </div>
              </div>
            </section>

            <div className="border-b border-gray-300"></div>

            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-4">
                8. Verification and Display of Information
              </h2>
              <div className="space-y-4">
                <p className="text-gray-700">
                  <span className="font-medium">8.1.</span> All professional
                  profiles and listings shall be verified before being
                  published.
                </p>
                <p className="text-gray-700">
                  <span className="font-medium">8.2.</span> Users are solely
                  responsible for maintaining the accuracy of the data they
                  publish. This includes qualifications, clinic address,
                  consultation timing, and services.
                </p>
                <p className="text-gray-700">
                  <span className="font-medium">8.3.</span> Doctor Bridge does
                  not endorse or guarantee the accuracy of any User-provided
                  content and shall not be liable for any claims arising
                  therefrom.
                </p>
              </div>
            </section>

            <div className="border-b border-gray-300"></div>

            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-4">
                9. Compliance with Laws and Guidelines
              </h2>
              <div className="space-y-4">
                <div>
                  <p className="text-gray-700 font-medium mb-2">
                    9.1. All Users must adhere to the regulations and guidelines
                    laid down by:
                  </p>
                  <ul className="list-disc ml-6 space-y-2 text-gray-700">
                    <li>National Medical Commission (NMC)</li>
                    <li>Telemedicine Practice Guidelines, 2020</li>
                    <li>Drugs and Cosmetics Act, 1940</li>
                    <li>
                      Clinical Establishments (Registration and Regulation) Act,
                      2010 (as applicable)
                    </li>
                    <li>Any other relevant central or state law.</li>
                  </ul>
                </div>
                <p className="text-gray-700">
                  <span className="font-medium">9.2.</span> Medical Service
                  Providers must operate under the licenses and norms
                  established by relevant authorities (e.g., CDSCO, NABL,
                  municipal health departments).
                </p>
              </div>
            </section>

            <div className="border-b border-gray-300"></div>

            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-4">
                10. Limitation of Liability
              </h2>
              <div className="space-y-4">
                <p className="text-gray-700">
                  <span className="font-medium">10.1.</span> Doctor Bridge is a
                  technology intermediary and does not engage in the direct
                  practice of medicine or provision of any health service.
                </p>
                <div>
                  <p className="text-gray-700 font-medium mb-2">
                    10.2. Doctor Bridge shall not be held liable for:
                  </p>
                  <ul className="list-disc ml-6 space-y-2 text-gray-700">
                    <li>
                      Any miscommunication or medical error arising from
                      referrals or interactions on the platform.
                    </li>
                    <li>
                      Any injury, harm, or loss resulting from reliance on the
                      services of listed doctors or healthcare providers.
                    </li>
                    <li>Data breaches resulting from user negligence.</li>
                  </ul>
                </div>
              </div>
            </section>

            <div className="border-b border-gray-300"></div>

            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-4">
                11. Suspension and Termination
              </h2>
              <div className="space-y-4">
                <div>
                  <p className="text-gray-700 font-medium mb-2">
                    11.1. Doctor Bridge reserves the right to:
                  </p>
                  <ul className="list-disc ml-6 space-y-2 text-gray-700">
                    <li>
                      Suspend or terminate access to the Platform for any User
                      who breaches these Terms or applicable laws.
                    </li>
                    <li>
                      Take appropriate legal action, including reporting to
                      medical councils, regulatory authorities, and law
                      enforcement in case of severe violations.
                    </li>
                  </ul>
                </div>
                <p className="text-gray-700">
                  <span className="font-medium">11.2.</span> Upon termination,
                  all licenses granted by the Platform shall immediately cease
                  and the User's data may be archived or deleted per legal
                  requirements.
                </p>
              </div>
            </section>

            <div className="border-b border-gray-300"></div>

            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-4">
                12. Intellectual Property
              </h2>
              <p className="text-gray-700">
                All content, logos, software, branding, and technology used in
                the Platform are the exclusive property of Doctor Bridge.
                Unauthorized use, duplication, or distribution is prohibited and
                subject to legal action.
              </p>
            </section>

            <div className="border-b border-gray-300"></div>

            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-4">
                13. Dispute Resolution and Governing Law
              </h2>
              <p className="text-gray-700">
                This Agreement shall be governed by the laws of India, and any
                dispute arising hereunder shall be subject to the exclusive
                jurisdiction of the courts at [RATLAM, Madhya Pradesh].
              </p>
            </section>

            <div className="border-b border-gray-300"></div>

            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-4">
                14. Modification of Terms
              </h2>
              <p className="text-gray-700">
                Doctor Bridge reserves the right to amend, update, or modify
                these Terms and Conditions at any time without prior notice.
                Continued use of the Platform after such changes constitutes
                acceptance of the revised Terms.
              </p>
            </section>

            <div className="border-b border-gray-300"></div>

            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-4">
                15. Grievance Redressal Officer
              </h2>
              <p className="text-gray-700 mb-4">
                In accordance with the Information Technology Act and rules made
                thereunder, the name and contact details of the Grievance
                Officer are as follows:
              </p>
              <div className="text-gray-700 space-y-1">
                <p>Grievance Officer: {GRIEVANCE_OFFICER}</p>
                <p>Email: {SUPPORT_EMAIL}</p>
                <p>Phone: {SUPPORT_PHONE}</p>
                <p>Address: {COMPANY_ADDRESS}</p>
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TermsAndConditions;
