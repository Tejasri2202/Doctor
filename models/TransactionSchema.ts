import mongoose, { Schema, Document } from "mongoose";

export interface ITransaction extends Document {
  doctorId: string;
  orderId: string;
  paymentSessionId: string;
  planId: string;
  amount: number;
  currency: string;
  status: "created" | "pending" | "completed" | "failed";
  durationMonths: number;
  monthlyEquivalent: number;
  paymentDate: Date;
}

const TransactionSchema = new Schema<ITransaction>(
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

TransactionSchema.index({ doctorId: 1, createdAt: -1 });
TransactionSchema.index({ orderId: 1 }, { unique: true });
TransactionSchema.index({ paymentSessionId: 1 }, { unique: true });

export default mongoose.models.Transaction ||
  mongoose.model<ITransaction>("Transaction", TransactionSchema);
