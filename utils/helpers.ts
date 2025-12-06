import { uploadToImageKit } from "@lib/imagekit";
import PushSubscriptionSchema from "@models/PushSubscriptionSchema";
import admin from "@lib/firebase-admin"; // Import from your central file

export const formatDate = (date: Date) => {
  // Format date as MM/DD/YYYY
  return new Intl.DateTimeFormat("en-US").format(new Date(date));
};

export const getExtension = (filename: string) => {
  return filename.substring(filename.lastIndexOf("."));
};

export const generateRandomDigits = (length: number): string => {
  const digits = "0123456789";
  let result = "";
  for (let i = 0; i < length; i++) {
    result += digits.charAt(Math.floor(Math.random() * digits.length));
  }
  return result;
};

/**
 * Uploads a file to ImageKit and returns its URL
 * @param file - The File object from formData
 * @param folder - Target folder in ImageKit (e.g. "blogs", "doctors")
 * @param prefix - Optional prefix for filename (e.g. doctorId, blogId)
 */
export async function handleImageUpload(
  file: File,
  folder: string,
  prefix?: string,
  overwrite: boolean = false
): Promise<string | null> {
  if (!file || file.size === 0) return null;

  try {
    const buffer = Buffer.from(await file.arrayBuffer());
    const extension = getExtension(file.name);

    let fileName: string;
    if (overwrite && prefix) {
      fileName = `${prefix}${extension}`; // overwrite style
    } else {
      const randomDigits = generateRandomDigits(8);
      fileName = `${prefix ? prefix + "_" : ""}${randomDigits}${extension}`;
    }
    console.log(fileName);
    const imageUrl = await uploadToImageKit(buffer, fileName, folder);
    return imageUrl || null;
  } catch (error) {
    console.error("Error in handleImageUpload:", error);
    return null;
  }
}

export const extractFileIdFromUrlOld = (url: string): string | null => {
  try {
    // ImageKit URLs typically look like: https://ik.imagekit.io/your_imagekit_id/filename.jpg
    const urlParts = url.split("/");
    return urlParts[urlParts.length - 1]; // Returns the filename with extension
  } catch (error) {
    console.error("Error extracting file ID from URL:", error);
    return null;
  }
};

export const extractFileIdFromUrl = (url: string): string | null => {
  try {
    const urlParts = url.split("/");
    const fileNameWithExt = urlParts[urlParts.length - 1];
    const fileId = fileNameWithExt.split(".")[0];
    return fileId;
  } catch (error) {
    console.error("Error extracting file ID from URL:", error);
    return null;
  }
};

export const sendFCMNotification = async (
  receiverId: string | null,
  messageContent: string,
  data: any
) => {
  try {
    if (!admin.apps.length) {
      console.error("Firebase Admin not initialized.");
      return;
    }

    let userSubscriptions;

    if (receiverId) {
      // Send to ONE user
      userSubscriptions = await PushSubscriptionSchema.find({
        userId: receiverId,
      });
    } else {
      // Broadcast to ALL users
      userSubscriptions = await PushSubscriptionSchema.find({});
    }

    if (!userSubscriptions.length) {
      console.log(
        receiverId
          ? `No FCM subscriptions found for user: ${receiverId}`
          : "No subscriptions found for broadcast."
      );
      return;
    }

    const allTokens = userSubscriptions.flatMap((sub) => sub.tokens);

    if (!allTokens.length) {
      console.log(
        receiverId
          ? `No tokens found for user: ${receiverId}`
          : "No tokens found for broadcast."
      );
      return;
    }

    const message = {
      notification: {
        title: "New Message",
        body: messageContent.substring(0, 100),
      },
      data,
      tokens: allTokens,
      apns: {
        payload: {
          aps: {
            sound: "default",
            badge: 1,
          },
        },
      },
      webpush: {
        notification: { icon: "/icon-192x192.png" },
        fcmOptions: {
          link: data?.url || "/messages",
        },
      },
    };

    const response = await admin.messaging().sendEachForMulticast(message);

    if (response.failureCount > 0) {
      const failedTokens: string[] = [];

      response.responses.forEach((resp, i) => {
        if (!resp.success) {
          failedTokens.push(allTokens[i]);
          console.error("Invalid token:", allTokens[i], resp.error);
        }
      });

      // In sendFCMNotification function, update the cleanup section:
      if (failedTokens.length > 0) {
        try {
          // Remove failed tokens from all subscriptions
          await PushSubscriptionSchema.updateMany(
            {}, // Apply to all documents
            {
              $pull: {
                tokens: { $in: failedTokens },
              },
            }
          );

          // Optional: Delete subscriptions with no tokens left
          await PushSubscriptionSchema.deleteMany({
            tokens: { $size: 0 },
          });

          console.log(`Removed ${failedTokens.length} invalid tokens`);
        } catch (cleanupError) {
          console.error("Token cleanup failed:", cleanupError);
        }
      }
    }
  } catch (error) {
    console.error("FCM notification error:", error);
  }
};
