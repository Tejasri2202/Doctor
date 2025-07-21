// File: app/api/blog/[id]/route.ts
import { NextResponse } from "next/server";
import dbConnect from "@lib/dbConnect";
import Doctor from "@models/DoctorSchema";

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await dbConnect();

    const { id } = await params; // Await params before destructuring
    const body = await request.json();
    const { doctorId, title, subtitle, tags, readTime } = body;

    // Validate required fields
    if (!doctorId || !title || !subtitle || !readTime) {
      return NextResponse.json(
        { success: false, message: "Missing required fields" },
        { status: 400 }
      );
    }

    // Find the doctor and the specific blog post
    const doctor = await Doctor.findOne({ id: doctorId });
    if (!doctor) {
      return NextResponse.json(
        { success: false, message: "Doctor not found" },
        { status: 404 }
      );
    }

    // Find the blog post index
    const blogIndex = doctor.blog.findIndex(
      (blog: any) => blog._id.toString() === id
    );

    if (blogIndex === -1) {
      return NextResponse.json(
        { success: false, message: "Blog post not found" },
        { status: 404 }
      );
    }

    // Update the blog post
    doctor.blog[blogIndex] = {
      ...doctor.blog[blogIndex],
      title,
      subtitle,
      tags: tags || [],
      readTime,
      updatedAt: new Date(),
    };

    // Save the updated doctor document
    await doctor.save();

    return NextResponse.json({
      success: true,
      message: "Blog post updated successfully",
      blog: doctor.blog[blogIndex],
    });
  } catch (error) {
    console.error("Error updating blog post:", error);
    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    );
  }
}

// DELETE - Delete a blog post
export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await dbConnect();

    const { id } = await params; // Await params before destructuring

    // Find the doctor that contains this blog post
    const doctor = await Doctor.findOne({ "blog._id": id });
    if (!doctor) {
      return NextResponse.json(
        { success: false, message: "Blog post not found" },
        { status: 404 }
      );
    }

    // Remove the blog post from the array
    doctor.blog = doctor.blog.filter((blog: any) => blog._id.toString() !== id);

    // Save the updated doctor document
    await doctor.save();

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
// GET - Get a specific blog post (optional, for completeness)
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await dbConnect();

    const { id } = await params;

    // Find the doctor that contains this blog post
    const doctor = await Doctor.findOne({ "blog._id": id });
    if (!doctor) {
      return NextResponse.json(
        { success: false, message: "Blog post not found" },
        { status: 404 }
      );
    }

    // Find the specific blog post
    const blogPost = doctor.blog.find(
      (blog: any) => blog._id.toString() === id
    );

    if (!blogPost) {
      return NextResponse.json(
        { success: false, message: "Blog post not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      blog: blogPost,
    });
  } catch (error) {
    console.error("Error fetching blog post:", error);
    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    );
  }
}
