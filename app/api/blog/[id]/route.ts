// File: app/api/blog/[id]/route.ts
import { NextResponse } from "next/server";
import dbConnect from "@lib/dbConnect";
import Doctor from "@models/DoctorSchema";
import Blog from "@models/BlogSchema";

// ---------------------- PUT - Update a blog ----------------------
export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await dbConnect();

    const { id } = await params;
    const body = await request.json();
    const { doctorId, title, subtitle, tags, readTime } = body;

    if (!doctorId || !title || !subtitle || !readTime) {
      return NextResponse.json(
        { success: false, message: "Missing required fields" },
        { status: 400 }
      );
    }

    // Verify doctor exists (custom doctor.id field)
    const doctor = await Doctor.findOne({ id: doctorId });
    if (!doctor) {
      return NextResponse.json(
        { success: false, message: "Doctor not found" },
        { status: 404 }
      );
    }

    // Update blog by _id and doctorId
    const updatedBlog = await Blog.findOneAndUpdate(
      { _id: id, doctorId: doctor._id },
      { title, subtitle, tags: tags || [], readTime },
      { new: true }
    );

    if (!updatedBlog) {
      return NextResponse.json(
        { success: false, message: "Blog post not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Blog post updated successfully",
      blog: updatedBlog,
    });
  } catch (error) {
    console.error("Error updating blog post:", error);
    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    );
  }
}

// ---------------------- DELETE - Remove a blog ----------------------
export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await dbConnect();

    const { id } = await params;

    const deletedBlog = await Blog.findByIdAndDelete(id);

    if (!deletedBlog) {
      return NextResponse.json(
        { success: false, message: "Blog post not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Blog post deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting blog post:", error);
    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    );
  }
}

// ---------------------- GET - Fetch a blog ----------------------

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await dbConnect();

    const { id } = await params;

    // Find blog by ID
    const blog = await Blog.findById(id);

    if (!blog) {
      return NextResponse.json(
        { success: false, message: "Blog post not found" },
        { status: 404 }
      );
    }

    // Fetch doctor by the ID field (not doctorId)
    // Your Doctor model has 'id' field, not 'doctorId' field
    const doctor = await Doctor.findOne({ id: blog.doctorId });

    return NextResponse.json({
      success: true,
      blog: {
        ...blog.toObject(),
        doctor: doctor
          ? {
              id: doctor.id,
              firstName: doctor.firstName,
              lastName: doctor.lastName,
              specialty: doctor.specialty,
              image: doctor.image,
              // Add other fields you need
            }
          : null,
      },
    });
  } catch (error) {
    console.error("Error fetching blog post:", error);

    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    );
  }
}
