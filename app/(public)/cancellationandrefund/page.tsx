import {
  COMPANY_ADDRESS,
  GRIEVANCE_OFFICER,
  SUPPORT_EMAIL,
  SUPPORT_PHONE,
} from "@constants/common";
import React from "react";

const CancellationAndRefund = () => {
  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-4xl mx-auto px-6 py-8">
        {/* Terms and Conditions */}
        <div className="mb-16">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              Cancellation and Refund Policy
            </h1>
            <h2 className="text-xl text-gray-700 mb-4">
              Doctor Bridge – A Healthcare Professional Networking and Directory
              Platform
            </h2>
            <p className="text-gray-600">Effective Date: 1st, August, 2025</p>
          </div>

          <div className="border-b border-gray-300 mb-8"></div>

          <div className="space-y-6 sm:space-y-8">
            <section>
              <h2 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-4 sm:mb-6">
                1. Subscription, Cancellation and Refund Policy
              </h2>

              <div className="space-y-6 sm:space-y-8">
                {/* Section 16.1 */}
                <div>
                  <h3 className="text-lg sm:text-xl font-medium text-gray-900 mb-3 sm:mb-4">
                    1.1. Subscription Payments
                  </h3>
                  <p className="text-gray-700 leading-relaxed text-sm sm:text-base">
                    All subscription fees paid to Doctor Bridge are final,
                    non-refundable, and non-transferable. By subscribing to any
                    plan, you acknowledge and agree that you are purchasing
                    access to the Platform and its services for the subscription
                    period chosen.
                  </p>
                </div>

                <div className="border-b border-gray-200"></div>

                {/* Section 16.2 */}
                <div>
                  <h3 className="text-lg sm:text-xl font-medium text-gray-900 mb-3 sm:mb-4">
                    1.2. No Refund Policy
                  </h3>
                  <p className="text-gray-700 leading-relaxed mb-4 text-sm sm:text-base">
                    Doctor Bridge follows a strict{" "}
                    <strong className="font-semibold text-gray-900">
                      "No Refund Policy"
                    </strong>
                    . Once a subscription is purchased and payment is processed,
                    no refund shall be issued under any circumstances, including
                    but not limited to:
                  </p>
                  <ul className="list-disc ml-4 sm:ml-6 space-y-2 text-gray-700 text-sm sm:text-base">
                    <li>Non-usage or partial usage of the Platform.</li>
                    <li>Dissatisfaction with the Platform or services.</li>
                    <li>
                      Voluntary account cancellation before the end of the
                      subscription term.
                    </li>
                  </ul>
                </div>

                <div className="border-b border-gray-200"></div>

                {/* Section 16.3 */}
                <div>
                  <h3 className="text-lg sm:text-xl font-medium text-gray-900 mb-3 sm:mb-4">
                    1.3. Cancellation of Subscription by User
                  </h3>
                  <p className="text-gray-700 leading-relaxed text-sm sm:text-base">
                    Users may cancel their subscription at any time; however,
                    such cancellation will only stop auto-renewals (if
                    applicable) and will not entitle the User to any refund for
                    the remaining subscription period. The User will continue to
                    have access to the Platform until the end of the
                    subscription term.
                  </p>
                </div>

                <div className="border-b border-gray-200"></div>

                {/* Section 16.4 */}
                <div>
                  <h3 className="text-lg sm:text-xl font-medium text-gray-900 mb-3 sm:mb-4">
                    1.4. Suspension or Termination by Doctor Bridge
                  </h3>
                  <p className="text-gray-700 leading-relaxed text-sm sm:text-base">
                    Doctor Bridge reserves the right to suspend or terminate any
                    User account found in violation of these Terms or applicable
                    laws. In such cases,{" "}
                    <strong className="font-semibold text-gray-900">
                      no refund or credit
                    </strong>
                    shall be provided for the remaining subscription period.
                  </p>
                </div>

                <div className="border-b border-gray-200"></div>

                {/* Section 16.5 */}
                <div>
                  <h3 className="text-lg sm:text-xl font-medium text-gray-900 mb-3 sm:mb-4">
                    1.5. Auto-Renewal
                  </h3>
                  <p className="text-gray-700 leading-relaxed text-sm sm:text-base">
                    If a subscription is set to auto-renew, Users are
                    responsible for disabling auto-renewal before the renewal
                    date if they do not wish to continue. Once a renewal payment
                    is processed, no refund will be issued.
                  </p>
                </div>
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CancellationAndRefund;
