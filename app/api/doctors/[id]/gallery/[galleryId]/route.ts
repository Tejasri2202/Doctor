// /api/doctores/[id]/gallery/[galleryId]
import dbConnect from "@lib/dbConnect";
import Doctor from "@models/DoctorSchema";
import { NextResponse } from "next/server";
import { deleteFileFromImageKit } from "@lib/imagekit";
import { extractFileIdFromUrl } from "utils/helpers";

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string; galleryId: string }> }
) {
  try {
    await dbConnect();

    const { id, galleryId } = await params;

    if (!id || !galleryId) {
      return NextResponse.json(
        { success: false, message: "Doctor ID and Gallery ID are required" },
        { status: 400 }
      );
    }
    const doctor = await Doctor.findOne({ id: id });

    if (!doctor) {
      return NextResponse.json(
        {
          success: false,
          message: "Doctor not found",
        },
        { status: 404 }
      );
    }

    const galleryItem = doctor.gallery.find(
      (item: any) => item._id.toString() === galleryId
    );

    if (!galleryItem) {
      return NextResponse.json(
        {
          success: false,
          message: "Gallery item not found",
        },
        { status: 404 }
      );
    }

    // const deletionResults = {
    //   image: { exists: false, success: true },
    //   video: { exists: false, success: true },
    // };

    // if (galleryItem.imageUrl) {
    //   deletionResults.image.exists = true;
    //   const fileId = extractFileIdFromUrl(galleryItem.imageUrl);
    //   if (fileId) {
    //     deletionResults.image.success = await deleteFileFromImageKit(fileId);
    //     if (!deletionResults.image.success) {
    //       console.warn(`Failed to delete image from ImageKit: ${fileId}`);
    //     }
    //   }
    // }

    // if (galleryItem.videoUrl) {
    //   deletionResults.video.exists = true;
    //   const fileId = extractFileIdFromUrl(galleryItem.videoUrl);
    //   if (fileId) {
    //     deletionResults.video.success = await deleteFileFromImageKit(fileId);
    //     if (!deletionResults.video.success) {
    //       console.warn(`Failed to delete video from ImageKit: ${fileId}`);
    //     }
    //   }
    // }

    // const allFilesDeleted =
    //   (!deletionResults.image.exists || deletionResults.image.success) &&
    //   (!deletionResults.video.exists || deletionResults.video.success);

    // if (!allFilesDeleted) {
    //   return NextResponse.json(
    //     {
    //       success: false,
    //       message:
    //         "Failed to delete media files from storage. Gallery item not removed.",
    //       details: {
    //         imageDeleted: deletionResults.image.exists
    //           ? deletionResults.image.success
    //           : "no-image",
    //         videoDeleted: deletionResults.video.exists
    //           ? deletionResults.video.success
    //           : "no-video",
    //       },
    //     },
    //     { status: 500 }
    //   );
    // }

    const result = await Doctor.findOneAndUpdate(
      { id: id },
      {
        $pull: {
          gallery: { _id: galleryId },
        },
      },
      { new: true }
    );

    return NextResponse.json(
      {
        success: true,
        message: "Gallery item deleted successfully",
        data: result.gallery,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error deleting gallery item:", error);
    return NextResponse.json(
      {
        success: false,
        message: "Internal server error",
        error: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
