import mongoose, { Schema, model, models } from "mongoose";

const SubscriptionSchema = new Schema(
  {
    title: { type: String, required: true },
    fee: { type: Number, required: true },
    descriptions: [{ type: String }],
  },
  { timestamps: true }
);

const Subscription =
  models.Subscription || model("Subscription", SubscriptionSchema);

export default Subscription;
