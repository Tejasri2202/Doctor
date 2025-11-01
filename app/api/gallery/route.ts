import { NextResponse } from "next/server";
import dbConnect from "@lib/dbConnect";
import Doctor from "@models/DoctorSchema";
import path from "path";
import fs from "fs/promises";
import { uploadToImageKit } from "@lib/imagekit";
import { handleImageUpload } from "utils/helpers";

// Format date as MM/DD/YYYY
const formatDate = (date: Date) => {
  return new Intl.DateTimeFormat("en-US").format(new Date(date));
};

// File size limits in bytes
const MAX_IMAGE_SIZE = 10 * 1024 * 1024; // 10MB
const MAX_VIDEO_SIZE = 100 * 1024 * 1024; // 100MB

// Allowed file types
const ALLOWED_IMAGE_TYPES = [
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/gif",
  "image/webp",
];
const ALLOWED_VIDEO_TYPES = [
  "video/mp4",
  "video/mov",
  "video/avi",
  "video/wmv",
  "video/flv",
  "video/webm",
];

export async function POST(req: Request) {
  await dbConnect();

  const formData = await req.formData();
  const doctorId = formData.get("doctorId") as string;
  const title = formData.get("title") as string;
  const subtitle = formData.get("subtitle") as string;
  const imageFile = formData.get("image") as File | null;
  const videoFile = formData.get("video") as File | null;

  // Validate required fields - either image OR video must be provided
  if (!doctorId || !title || !subtitle || (!imageFile && !videoFile)) {
    return NextResponse.json(
      {
        success: false,
        message:
          "doctorId, title, subtitle, and either image or video are required",
      },
      { status: 400 }
    );
  }

  try {
    let imageUrl = "";
    let videoUrl = "";

    // Validate and upload image if provided
    if (imageFile) {
      // Check image file size
      if (imageFile.size > MAX_IMAGE_SIZE) {
        return NextResponse.json(
          {
            success: false,
            message: `Image file too large. Maximum size allowed is ${
              MAX_IMAGE_SIZE / 1024 / 1024
            }MB.`,
          },
          { status: 400 }
        );
      }

      // Check image file type
      if (!ALLOWED_IMAGE_TYPES.includes(imageFile.type)) {
        return NextResponse.json(
          {
            success: false,
            message: `Invalid image format. Allowed formats: ${ALLOWED_IMAGE_TYPES.map(
              (type) => type.split("/")[1]
            ).join(", ")}`,
          },
          { status: 400 }
        );
      }

      // Upload image
      const imageUploadResult = await handleImageUpload(
        imageFile,
        "gallery",
        doctorId
      );
      if (!imageUploadResult) {
        return NextResponse.json(
          { success: false, message: "Image upload failed" },
          { status: 500 }
        );
      }
      imageUrl = imageUploadResult;
    }

    // Validate and upload video if providedd
    if (videoFile) {
      // Check video file size
      if (videoFile.size > MAX_VIDEO_SIZE) {
        return NextResponse.json(
          {
            success: false,
            message: `Video file too large. Maximum size allowed is ${
              MAX_VIDEO_SIZE / 1024 / 1024
            }MB.`,
          },
          { status: 400 }
        );
      }

      // Check video file type
      if (!ALLOWED_VIDEO_TYPES.includes(videoFile.type)) {
        return NextResponse.json(
          {
            success: false,
            message: `Invalid video format. Allowed formats: ${ALLOWED_VIDEO_TYPES.map(
              (type) => type.split("/")[1]
            ).join(", ")}`,
          },
          { status: 400 }
        );
      }

      // Upload video
      const videoUploadResult = await handleImageUpload(
        videoFile,
        "gallery",
        doctorId
      );
      if (!videoUploadResult) {
        return NextResponse.json(
          { success: false, message: "Video upload failed" },
          { status: 500 }
        );
      }
      videoUrl = videoUploadResult;
    }

    // Find doctor
    const doctor = await Doctor.findOne({ id: doctorId });
    if (!doctor) {
      return NextResponse.json(
        { success: false, message: "Doctor not found" },
        { status: 404 }
      );
    }

    // Create gallery item with only the provided media
    const newGalleryItem = {
      ...(imageUrl && { imageUrl }), // Only include if imageUrl exists
      ...(videoUrl && { videoUrl }), // Only include if videoUrl exists
      title,
      subtitle,
      createdAt: new Date(),
    };

    doctor.gallery.push(newGalleryItem);
    await doctor.save();

    return NextResponse.json({
      success: true,
      gallery: doctor.gallery,
      message: "Media uploaded successfully",
    });
  } catch (error) {
    console.error("Error uploading media:", error);

    // Handle specific ImageKit errors
    if (error instanceof Error) {
      if (error.message.includes("file size exceeds")) {
        return NextResponse.json(
          {
            success: false,
            message:
              "File size exceeds the maximum allowed limit. Please try a smaller file.",
          },
          { status: 400 }
        );
      }

      if (error.message.includes("invalid file parameter")) {
        return NextResponse.json(
          {
            success: false,
            message:
              "Invalid file format or corrupted file. Please try again with a valid file.",
          },
          { status: 400 }
        );
      }
    }

    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    );
  }
}

// GET /api/gallery?doctorId=6aup8kh7
export async function GET(req: Request) {
  await dbConnect();

  try {
    const { searchParams } = new URL(req.url);
    const doctorId = searchParams.get("doctorId");

    if (!doctorId) {
      return NextResponse.json(
        { success: false, message: "doctorId is required in query params" },
        { status: 400 }
      );
    }

    const doctor = await Doctor.findOne({ id: doctorId }).select("gallery");
    if (!doctor) {
      return NextResponse.json(
        { success: false, message: "Doctor not found" },
        { status: 404 }
      );
    }

    const formattedGallery = doctor.gallery.map((item: any) => ({
      ...item.toObject(),
      createdAtFormatted: formatDate(item.createdAt),
    }));

    return NextResponse.json({ success: true, gallery: formattedGallery });
  } catch (error) {
    console.error("Error fetching gallery:", error);
    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    );
  }
}
