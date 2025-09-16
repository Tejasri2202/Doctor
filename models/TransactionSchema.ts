import mongoose, { Schema } from "mongoose";

const TransactionSchema = new Schema(
  {
    doctorId: {
      type: String,
      ref: "Doctor",
      required: true,
    },
    razorpayOrderId: {
      type: String,
      required: true,
    },
    razorpayPaymentId: {
      type: String,
      required: true,
    },
    razorpaySignature: {
      type: String,
      required: true,
    },
    planId: {
      type: String,
      ref: "Subscription",
      required: true,
    },
    amount: {
      type: Number,
      required: true,
    },
    currency: {
      type: String,
      required: true,
      default: "INR",
    },
    status: {
      type: String,
      required: true,
      enum: ["created", "pending", "completed", "failed", "refunded"],
      default: "created",
    },
    receipt: {
      type: String,
      required: true,
    },
    paymentDate: {
      type: Date,
      required: true,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

// Add index for better query performance
TransactionSchema.index({ doctorId: 1, createdAt: -1 });
TransactionSchema.index({ razorpayOrderId: 1 }, { unique: true });
TransactionSchema.index({ razorpayPaymentId: 1 }, { unique: true });

const Transaction =
  mongoose.models.Transaction ||
  mongoose.model("Transaction", TransactionSchema);

export default Transaction;
