import twilio from "twilio";
import Doctor from "@models/DoctorSchema"; // Import your Doctor model
import dbConnect from "@lib/dbConnect"; // Import your database connection

const accountSid = process.env.TWILIO_ACCOUNT_SID;
const authToken = process.env.TWILIO_AUTH_TOKEN;
const twilioPhoneNumber = process.env.TWILIO_PHONE_NUMBER;

const client = twilio(accountSid, authToken);

export const sendOTP = async (
  phone: string
): Promise<{ success: boolean; message: string }> => {
  try {
    await dbConnect(); // Ensure database connection

    // Generate 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000); // 5 minutes expiry

    // Store OTP in database
    const doctor = await Doctor.findOneAndUpdate(
      { phone },
      {
        otp,
        otpExpires: expiresAt,
        phoneVerified: false, // Reset verification status when sending new OTP
      },
      { new: true, upsert: false } // Don't create new doctor, just update existing
    );

    if (!doctor) {
      return {
        success: false,
        message: "No doctor found with this phone number",
      };
    }

    // Send SMS via Twilio
    const message = await client.messages.create({
      body: `Your DrBridge OTP code is: ${otp}. This code expires in 5 minutes.`,
      from: twilioPhoneNumber,
      to: `+91${phone}`, // Assuming Indian numbers, adjust country code as needed
    });

    console.log(`OTP sent to ${phone}: ${otp}`);
    return { success: true, message: "OTP sent successfully" };
  } catch (error) {
    console.error("Twilio or database error:", error);
    return { success: false, message: "Failed to send OTP" };
  }
};

export const verifyOTP = async (
  phone: string,
  code: string
): Promise<boolean> => {
  try {
    await dbConnect(); // Ensure database connection

    const doctor = await Doctor.findOne({ phone });

    if (!doctor || !doctor.otp || !doctor.otpExpires) {
      return false;
    }

    // Check if OTP is expired
    if (new Date() > doctor.otpExpires) {
      // Clean up expired OTP
      await Doctor.findOneAndUpdate(
        { phone },
        {
          otp: undefined,
          otpExpires: undefined,
        }
      );
      return false;
    }

    // Check if OTP matches (case insensitive if needed)
    if (doctor.otp === code) {
      // Remove OTP and mark phone as verified
      await Doctor.findOneAndUpdate(
        { phone },
        {
          otp: undefined,
          otpExpires: undefined,
          phoneVerified: true,
        }
      );
      return true;
    }

    return false;
  } catch (error) {
    console.error("Database error during OTP verification:", error);
    return false;
  }
};

// Optional: Cleanup expired OTPs periodically (not strictly necessary but good practice)
setInterval(async () => {
  try {
    await dbConnect();
    const now = new Date();

    await Doctor.updateMany(
      {
        otpExpires: { $lt: now }, // Find documents where OTP has expired
      },
      {
        otp: undefined,
        otpExpires: undefined,
      }
    );
  } catch (error) {
    console.error("Error cleaning expired OTPs:", error);
  }
}, 60 * 1000); // Clean every minute
