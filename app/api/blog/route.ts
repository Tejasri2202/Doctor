import dbConnect from "@lib/dbConnect";
import BlogSchema from "@models/BlogSchema";
import Doctor from "@models/DoctorSchema";
import { NextResponse } from "next/server";
import { uploadToImageKit } from "@lib/imagekit";

// Format date as MM/DD/YYYY
const formatDate = (date: Date) => {
  return new Intl.DateTimeFormat("en-US").format(new Date(date));
};

function getExtension(filename: string) {
  return filename.substring(filename.lastIndexOf("."));
}

function generateRandomDigits(length: number): string {
  const digits = "0123456789";
  let result = "";
  for (let i = 0; i < length; i++) {
    result += digits.charAt(Math.floor(Math.random() * digits.length));
  }
  return result;
}

// POST: Add blog item
export async function POST(req: Request) {
  await dbConnect();

  try {
    const formData = await req.formData();

    const doctorId = formData.get("doctorId") as string;
    const title = formData.get("title") as string;
    const subtitle = formData.get("subtitle") as string;
    const readTime = formData.get("readTime") as string;
    const tags = formData.get("tags") as string;
    const imageFile = formData.get("image") as File | null;

    if (!doctorId || !title || !subtitle || !readTime) {
      return NextResponse.json(
        {
          success: false,
          message: "doctorId, title, subtitle, and readTime are required",
        },
        { status: 400 }
      );
    }

    // Doctor has a custom `id` field (not _id)
    const doctor = await Doctor.findOne({ id: doctorId });
    if (!doctor) {
      return NextResponse.json(
        { success: false, message: "Doctor not found" },
        { status: 404 }
      );
    }

    let imageUrl = "";

    // Handle image upload if provided
    if (imageFile && imageFile.size > 0) {
      try {
        const buffer = Buffer.from(await imageFile.arrayBuffer());
        const extension = getExtension(imageFile.name);
        const randomDigits = generateRandomDigits(8);
        const fileName = `${doctorId}_${randomDigits}${extension}`;

        imageUrl = await uploadToImageKit(buffer, fileName, "blogs");

        if (!imageUrl) {
          return NextResponse.json(
            { success: false, message: "Failed to upload image" },
            { status: 500 }
          );
        }
      } catch (uploadError) {
        console.error("Error uploading image:", uploadError);
        return NextResponse.json(
          { success: false, message: "Error uploading image" },
          { status: 500 }
        );
      }
    }

    // Parse tags from JSON string
    let parsedTags: string[] = [];
    try {
      parsedTags = tags ? JSON.parse(tags) : [];
    } catch (error) {
      console.error("Error parsing tags:", error);
      parsedTags = [];
    }

    // Create a new Blog
    const newBlog = await BlogSchema.create({
      doctorId: doctor.id,
      title,
      subtitle,
      tags: Array.isArray(parsedTags) ? parsedTags : [],
      readTime,
      image: imageUrl || "",
    });

    return NextResponse.json({ success: true, blog: newBlog }, { status: 201 });
  } catch (error) {
    console.error("Error adding blog item:", error);
    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    );
  }
}

// GET: Fetch blogs by doctorId

// GET: Fetch blogs by doctorId
export async function GET(req: Request) {
  await dbConnect();

  try {
    const { searchParams } = new URL(req.url);
    const doctorId = searchParams.get("doctorId");

    let blogs;

    if (doctorId) {
      // Verify doctor exists (custom id field)
      const doctor = await Doctor.findOne({ id: doctorId }).select(
        "id firstName lastName"
      );
      if (!doctor) {
        return NextResponse.json(
          { success: false, message: "Doctor not found" },
          { status: 404 }
        );
      }

      // Fetch blogs for this doctor
      blogs = await BlogSchema.find({ doctorId: doctor.id })
        .sort({ createdAt: -1 })
        .select("-__v");

      // Attach doctor info
      blogs = blogs.map((blog: any) => ({
        ...blog.toObject(),
        createdAtFormatted: formatDate(blog.createdAt),
        doctorName: `${doctor.firstName ?? ""} ${doctor.lastName ?? ""}`.trim(),
      }));
    } else {
      // Fetch ALL blogs if no doctorId param
      blogs = await BlogSchema.find().sort({ createdAt: -1 }).select("-__v");

      // Fetch doctors for all blogs in one query (by custom id)
      const doctorIds = blogs.map((b) => b.doctorId);
      const doctors = await Doctor.find({ id: { $in: doctorIds } }).select(
        "id firstName lastName"
      );

      const doctorMap: Record<string, string> = {};
      doctors.forEach((doc) => {
        doctorMap[doc.id] = `${doc.firstName ?? ""} ${
          doc.lastName ?? ""
        }`.trim();
      });

      // Attach doctorName to blogs
      blogs = blogs.map((blog: any) => ({
        ...blog.toObject(),
        createdAtFormatted: formatDate(blog.createdAt),
        doctorName: doctorMap[blog.doctorId] || "",
      }));
    }

    return NextResponse.json({ success: true, blogs });
  } catch (error) {
    console.error("Error fetching blogs:", error);
    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    );
  }
}
