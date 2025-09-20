// lib/firebase-admin.ts
import admin from "firebase-admin";

// Check if Firebase Admin is already initialized
if (!admin.apps.length) {
  try {
    // Get the private key and replace escaped newlines
    const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, "\n");

    if (!privateKey) {
      console.warn("FIREBASE_PRIVATE_KEY environment variable is not set");
      // Don't throw error to avoid breaking the app
    } else if (
      !process.env.FIREBASE_CLIENT_EMAIL ||
      !process.env.FIREBASE_PROJECT_ID
    ) {
      console.warn(
        "Firebase Admin environment variables are not fully configured"
      );
    } else {
      // Create service account configuration
      const serviceAccount = {
        projectId: process.env.FIREBASE_PROJECT_ID,
        privateKey: privateKey,
        clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
      };

      // Initialize Firebase Admin
      admin.initializeApp({
        credential: admin.credential.cert(
          serviceAccount as admin.ServiceAccount
        ),
      });

      console.log("Firebase Admin initialized successfully");
    }
  } catch (error) {
    console.error("Firebase Admin initialization error:", error);
  }
}

export default admin;
