type Referral = {
  id: string;
  doctorName: string;
  referredToName: string;
  patientFullName: string;
  description?: string;
  status: "pending" | "accepted" | "rejected";
  createdAt: string;
};

interface ReferralsListProps {
  referrals: Referral[];
}

const ReferralsList: React.FC<ReferralsListProps> = ({ referrals }) => {
  return (
    <div className="bg-white p-6 rounded-xl shadow-lg space-y-4">
      <h2 className="text-xl font-semibold text-gray-800">
        Monitor all referrals between doctors
      </h2>
      <div className="space-y-3">
        {referrals.map((referral) => (
          <div
            key={referral.id}
            className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:shadow-md transition-shadow duration-200"
          >
            <div className="space-y-2 flex-1">
              {/* Doctor -> Referred To */}
              <div className="flex items-center gap-3">
                <div className="font-medium text-gray-900 text-sm">
                  {referral.doctorName}
                  <span className="text-gray-400 mx-2">→</span>
                  {referral.referredToName}
                </div>

                {/* Status Badge */}
                <div
                  className={`
                    inline-flex items-center px-3 py-1 rounded-full text-xs font-medium
                    ${
                      referral.status === "accepted"
                        ? "bg-green-50 text-green-700 border border-green-200"
                        : ""
                    }
                    ${
                      referral.status === "rejected"
                        ? "bg-red-50 text-red-700 border border-red-200"
                        : ""
                    }
                    ${
                      referral.status === "pending"
                        ? "bg-yellow-50 text-yellow-700 border border-yellow-200"
                        : ""
                    }
                  `}
                >
                  <div
                    className={`
                      w-2 h-2 rounded-full mr-2
                      ${referral.status === "accepted" ? "bg-green-500" : ""}
                      ${referral.status === "rejected" ? "bg-red-500" : ""}
                      ${referral.status === "pending" ? "bg-yellow-500" : ""}
                    `}
                  ></div>
                  {referral.status.charAt(0).toUpperCase() +
                    referral.status.slice(1)}
                </div>
              </div>

              {/* Patient & Date */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">
                <div className="flex items-center gap-2">
                  <span className="text-gray-500 font-medium">Patient:</span>
                  <span className="text-gray-900">
                    {referral.patientFullName}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-gray-500 font-medium">Date:</span>
                  <span className="text-gray-900">
                    {new Date(referral.createdAt).toLocaleDateString("en-US", {
                      year: "numeric",
                      month: "short",
                      day: "numeric",
                    })}
                  </span>
                </div>
              </div>

              {/* Description */}
              {referral.description && (
                <div className="text-sm">
                  <span className="text-gray-500 font-medium">
                    Description:{" "}
                  </span>
                  <span className="text-gray-700 line-clamp-1">
                    {referral.description}
                  </span>
                </div>
              )}
            </div>
          </div>
        ))}

        {referrals.length === 0 && (
          <p className="text-gray-500 text-sm text-center py-4">
            No referrals found.
          </p>
        )}
      </div>
    </div>
  );
};

export default ReferralsList;
