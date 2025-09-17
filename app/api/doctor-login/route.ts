import { NextResponse } from "next/server";
import dbConnect from "@lib/dbConnect";
import Doctor from "@models/DoctorSchema";
import Referral from "@models/ReferralSchema"; // Import the Referral model

export async function POST(request: Request) {
  await dbConnect();

  try {
    const { email, phone, password } = await request.json();

    if ((email && phone) || (!email && !phone)) {
      return NextResponse.json(
        {
          success: false,
          error: "Please provide either email or phone number (but not both).",
        },
        { status: 400 }
      );
    }

    if (!password) {
      return NextResponse.json(
        { success: false, error: "Password is required." },
        { status: 400 }
      );
    }

    let query = {};
    let identifierType = "";

    if (email) {
      query = { email };
      identifierType = "email";
    } else if (phone) {
      const cleanedPhone = phone.replace(/\D/g, "");
      query = { phone: cleanedPhone };
      identifierType = "phone";
    }

    const doctor = await Doctor.findOne(query).select("+password");

    if (!doctor) {
      return NextResponse.json(
        {
          success: false,
          error: `Invalid Credentials.`,
        },
        { status: 401 }
      );
    }

    if (doctor.status !== "approved") {
      return NextResponse.json(
        {
          success: false,
          error: `Your account is not yet approved. Please contact administrator.`,
        },
        { status: 403 }
      );
    }

    if (!(await doctor.comparePassword(password))) {
      return NextResponse.json(
        {
          success: false,
          error: `Invalid Credentials`,
        },
        { status: 401 }
      );
    }

    // Get referral counts
    const doctorId = doctor.id.toString();

    // Count total sent referrals (where doctorId matches)
    const totalSentReferrals = await Referral.countDocuments({
      doctorId: doctorId,
    });

    // Count total received referrals (where referredTo matches)
    const totalReceivedReferrals = await Referral.countDocuments({
      referredTo: doctorId,
    });

    // Convert to plain object and remove password
//     const doctorObj = doctor.toObject();
//     delete doctorObj.password;

//     return NextResponse.json({
//       success: true,
//       doctor: doctorObj,
//       totalSentReferrals,
//       totalReceivedReferrals,
//     });
//   } catch (err) {
//     console.error("Login error:", err);
//     return NextResponse.json(
//       { success: false, error: "Internal server error." },
//       { status: 500 }
//     );
//   }
// }


const doctorObj = doctor.toObject();
delete doctorObj.password;

return NextResponse.json({
  success: true,
  doctor: {
    ...doctorObj,
    image: doctorObj.image || "/img/doctor-default-avatar.png",
  },
  totalSentReferrals,
  totalReceivedReferrals,
})
} catch (err) {
     console.error("Login error:", err);
      return NextResponse.json(
        { success: false, error: "Internal server error." },
        { status: 500 }
      );
     }
   }
