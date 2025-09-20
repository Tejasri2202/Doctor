import mongoose, { Document, Schema } from "mongoose";

export interface IPushSubscription extends Document {
  userId: string;
  tokens: string[]; // Array to store multiple device tokens
  platform: string; // e.g., 'web', 'android', 'ios'
  userAgent?: string;
  createdAt: Date;
  updatedAt: Date;
}

const PushSubscriptionSchema: Schema = new Schema(
  {
    userId: {
      type: String,
      required: true,
      index: true,
    },
    tokens: [
      {
        type: String,
        required: true,
      },
    ],
    platform: {
      type: String,
      default: "web",
    },
    userAgent: {
      type: String,
      required: false,
    },
  },
  {
    timestamps: true,
  }
);

// Compound index for efficient querying
PushSubscriptionSchema.index({ userId: 1, platform: 1 });

export default mongoose.models.PushSubscription ||
  mongoose.model<IPushSubscription>("PushSubscription", PushSubscriptionSchema);
