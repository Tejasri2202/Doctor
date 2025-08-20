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
    unique: true,
    maxlength: 100,
    lowercase: true,
    trim: true,
  },
  phone: {
    type: String,
    maxlength: 20,
    unique: true,
  },
  planType: {
    type: String,
    required: true,
    enum: ["general", "specialist"],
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
  blog: [
    {
      title: {
        type: String,
        required: true,
      },
      subtitle: {
        type: String,
        required: true,
      },
      readTime: {
        type: String,
        required: true,
      },
      tags: {
        type: [String],
        default: [],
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
      },
      startTime: {
        type: String,
        match: /^([1-9]|1[0-2]):[0-5][0-9](AM|PM)$/, // e.g. "9:00AM"
      },
      endTime: {
        type: String,
        match: /^([1-9]|1[0-2]):[0-5][0-9](AM|PM)$/, // e.g. "5:00PM"
      },
      isAvailable: {
        type: Boolean,
        default: true,
      },
      location: {
        type: String,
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
  referrals: [
    {
      patientFullName: {
        type: String,
        required: true,
        maxlength: 200,
      },
      description: {
        type: String,
        required: true,
      },
      images: {
        type: [String],
        validate: {
          validator: function (images: string[]) {
            return images.length <= 3;
          },
          message: "Cannot have more than 3 images per referral",
        },
      },
      referredTo: {
        type: String,
        required: true,
      },
      referredToName: {
        type: String,
        required: true,
      },
      referredToSpecialty: {
        type: String,
        required: true,
      },
      status: {
        type: String,
        enum: ["pending", "accepted", "rejected"],
        default: "pending",
      },
      createdAt: {
        type: Date,
        default: Date.now,
      },
    },
  ],

  // ✅ New optional documents field
  documents: {
    practiceLicense: {
      type: String, // will store file URL or path
      required: true,
    },
    medicalCertificate: {
      type: String,
      required: true,
    },
    identityProof: {
      type: String,
      required: true,
    },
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

const Doctor = mongoose.models.Doctor || mongoose.model("Doctor", DoctorSchema);

export default Doctor;
