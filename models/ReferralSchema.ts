import mongoose from "mongoose";

const ReferralSchema = new mongoose.Schema({
  doctorId: {
    type: String, // Use String instead of ObjectId
    ref: "Doctor",
    required: true,
  },
  doctorName: {
    type: String,
    required: true,
  },
  patientFullName: {
    type: String,
    required: true,
    maxlength: 200,
  },
  description: {
    type: String,
    required: true,
  },
  images: [
    {
      type: [String], // Array of strings
      validate: {
        validator: function (images: string[]) {
          return images.length <= 3;
        },
        message: "Cannot have more than 3 images per referral",
      },
    },
  ],
  referredTo: {
    type: String, // Use String instead of ObjectId
    ref: "Doctor",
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
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

// Update timestamp
ReferralSchema.pre("save", function (next) {
  this.updatedAt = new Date();
  next();
});

const Referral =
  mongoose.models.Referral || mongoose.model("Referral", ReferralSchema);

export default Referral;
