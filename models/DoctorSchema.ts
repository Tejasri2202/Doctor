import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const DoctorSchema = new mongoose.Schema({
  id: {
    type: String,
    required: true,
    unique: true,
    maxlength: 8,
  },
  firstName: {
    type: String,
    required: true,
    maxlength: 100,
    trim: true,
  },
  lastName: {
    type: String,
    required: true,
    maxlength: 100,
    trim: true,
  },
  gender: {
    type: String,
    required: true,
    enum: ["male", "female", "other"],
  },
  email: {
    type: String,
    maxlength: 100,
    lowercase: true,
    trim: true,
  },
  phone: {
    type: String,
    maxlength: 20,
    unique: true,
  },
  clinicPhone: {
    type: String,
    maxlength: 20,
  },
  isSubscribed: {
    type: Boolean,
    default: false,
  },
  subscriptionPlan: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Subscription",
  },
  subscriptionStartDate: {
    type: Date,
  },
  subscriptionEndDate: {
    type: Date,
  },
  subscriptionStatus: {
    type: String,
    enum: ["active", "expired", "canceled"],
    default: "expired",
  },
  subscriptionDuration: {
    type: Number,
    default: 0, // Duration in monthss
  },
  otp: String, // Stores the OTP code
  otpExpires: Date, // OTP expiration time
  phoneVerified: { type: Boolean, default: false }, // Verification status
  planType: {
    type: String,
    required: true,
    enum: ["general", "specialist"],
  },
  status: {
    type: String,
    default: "pending",
    enum: ["pending", "approved", "rejected"],
  },
  specialty: {
    type: String,
    maxlength: 100,
  },
  bio: {
    type: String,
    required: true,
  },
  qualification: {
    type: String,
    required: true,
    maxlength: 150,
  },
  experience: {
    type: Number,
    required: true,
    min: 0,
  },
  image: {
    type: String,
    required: true,
    default: "/img/doctor-default-avatar.png",
  },
  socials: {
    instagram: {
      type: String,
      maxlength: 255,
    },
    facebook: {
      type: String,
      maxlength: 255,
    },
    linkedin: {
      type: String,
      maxlength: 255,
    },
  },
  password: {
    type: String,
    required: true,
    default: "1234doc",
    minlength: 4,
    select: false,
  },
  gallery: [
    {
      imageUrl: {
        type: String,
        required: true,
      },
      videoUrl: {
        type: String,
      },
      title: {
        type: String,
        required: true,
      },
      subtitle: {
        type: String,
        required: true,
      },
      createdAt: {
        type: Date,
        default: Date.now,
      },
    },
  ],
  schedule: [
    {
      day: {
        type: String,
        enum: [
          "monday",
          "tuesday",
          "wednesday",
          "thursday",
          "friday",
          "saturday",
          "sunday",
        ],
        lowercase: true,
        required: true,
      },
      timeSlots: [
        {
          startTime: {
            type: String,
            match: /^([1-9]|1[0-2]):[0-5][0-9](AM|PM)$/, // e.g. "9:00AM"
            required: true,
          },
          endTime: {
            type: String,
            match: /^([1-9]|1[0-2]):[0-5][0-9](AM|PM)$/, // e.g. "5:00PM"
            required: true,
          },
          location: {
            type: String,
            required: true,
          },
        },
      ],
      isAvailable: {
        type: Boolean,
        default: true,
      },
    },
  ],
  locations: [
    {
      address: {
        type: String,
        required: true,
        maxlength: 255,
      },
      city: {
        type: String,
        required: true,
        maxlength: 100,
      },
      state: {
        type: String,
        required: true,
        maxlength: 100,
      },
      country: {
        type: String,
        required: true,
        maxlength: 100,
      },
      zipcode: {
        type: String,
        required: true,
        maxlength: 20,
      },
      createdAt: {
        type: Date,
        default: Date.now,
      },
    },
  ],
  documents: {
    practiceLicense: String,
    medicalCertificate: String,
    identityProof: String,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

// Password hashing
DoctorSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

// Update timestamp
DoctorSchema.pre("save", function (next) {
  this.updatedAt = new Date();
  next();
});

// Password comparison method
DoctorSchema.methods.comparePassword = async function (password: string) {
  return await bcrypt.compare(password, this.password);
};

// Method to check if subscription is active
DoctorSchema.methods.isSubscriptionActive = function () {
  return (
    this.subscriptionStatus === "active" &&
    this.subscriptionEndDate &&
    this.subscriptionEndDate > new Date()
  );
};

// Method to get remaining subscription days
DoctorSchema.methods.getRemainingSubscriptionDays = function () {
  if (!this.subscriptionEndDate || !this.isSubscriptionActive()) {
    return 0;
  }
  const now = new Date();
  const end = new Date(this.subscriptionEndDate);
  const diffTime = Math.max(0, end.getTime() - now.getTime());
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
};

const Doctor = mongoose.models.Doctor || mongoose.model("Doctor", DoctorSchema);

export default Doctor;
