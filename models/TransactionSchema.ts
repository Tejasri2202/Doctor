import mongoose, { Schema } from "mongoose";

const TransactionSchema = new Schema(
  {
    doctorId: { type: String, required: true },
    orderId: { type: String, required: true, unique: true },
    paymentSessionId: { type: String, required: true, unique: true },
    planId: { type: String, required: true },
    amount: { type: Number, required: true },
    currency: { type: String, default: "INR" },
    status: {
      type: String,
      enum: ["created", "pending", "completed", "failed"],
      default: "created",
    },
    durationMonths: { type: Number, required: true },
    monthlyEquivalent: { type: Number, required: true },
    paymentDate: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

// Keep only the non-duplicate index
TransactionSchema.index({ doctorId: 1, createdAt: -1 });

export default mongoose.models.Transaction ||
  mongoose.model("Transaction", TransactionSchema);
