import dbConnect from "@lib/dbConnect";
import Doctor from "@models/DoctorSchema";
import Blog from "@models/BlogSchema";
import { NextResponse } from "next/server";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await dbConnect();

    const { id } = await params;

    if (!id) {
      return NextResponse.json(
        { error: "Doctor ID is required" },
        { status: 400 }
      );
    }

    // Find doctor by custom `id`
    const doctor = await Doctor.findOne({ id });
    if (!doctor) {
      return NextResponse.json({ error: "Doctor not found" }, { status: 404 });
    }

    // Fetch blogs for this doctor
    const blogs = await Blog.find({ doctorId: id }).sort({ createdAt: -1 });

    // Add doctor name to each blog
    const blogsWithDoctorName = blogs.map((blog) => ({
      ...blog.toObject(),
      doctorName: `${doctor.firstName} ${doctor.lastName}`,
    }));

    return NextResponse.json({
      success: true,
      doctor,
      blogs: blogsWithDoctorName,
    });
  } catch (error) {
    console.error("Error fetching doctor:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
