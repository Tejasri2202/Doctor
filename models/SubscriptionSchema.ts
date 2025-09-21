import mongoose, { Schema, model, models } from "mongoose";

const SubscriptionDurationSchema = new Schema({
  months: { type: Number, required: true },
  label: { type: String, required: true },
  discount: { type: Number, default: 0 },
  totalAmount: { type: Number, required: true },
  monthlyEquivalent: { type: Number, required: true },
});

const SubscriptionSchema = new Schema(
  {
    title: { type: String, required: true },
    isFree: { type: Boolean, default: false },
    baseMonthlyFee: { type: Number, default: 0 },
    descriptions: [{ type: String }],
    durations: [SubscriptionDurationSchema],
    isPopular: { type: Boolean, default: false },
  },
  { timestamps: true }
);

const Subscription =
  models.Subscription || model("Subscription", SubscriptionSchema);

export default Subscription;
