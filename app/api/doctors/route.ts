import { NextResponse } from 'next/server';
import { writeFile } from 'fs/promises';
import path from 'path';
import dbConnect from '@lib/dbConnect';
import Doctor from '@models/DoctorSchema';



// Updated uploadImage
const uploadImage = async (
  file: File,
  firstName: string,
  lastName: string
): Promise<string> => {
  try {
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const timestamp = Date.now();
    const ext = path.extname(file.name);
    const cleanFirst = firstName.toLowerCase().replace(/\s+/g, "_");
    const cleanLast = lastName.toLowerCase().replace(/\s+/g, "_");

    const filename = `${cleanFirst}_${cleanLast}_${timestamp}${ext}`;
    const uploadDir = path.join(process.cwd(), "public/uploads/doctors");

    const filePath = path.join(uploadDir, filename);
    await writeFile(filePath, buffer);

    return `/uploads/doctors/${filename}`;
  } catch (error) {
    console.error("Error uploading image:", error);
    throw new Error("Image upload failed");
  }
};

// POST handler
export async function POST(request: Request) {
  await dbConnect();

  try {
    const formData = await request.formData();

    const firstName = formData.get("firstName") as string;
    const lastName = formData.get("lastName") as string;
    const imageFile = formData.get("image") as File | null;

    let imageUrl = "";

    if (imageFile && firstName && lastName) {
      imageUrl = await uploadImage(imageFile, firstName, lastName);
    }

    const locationsJson = formData.get("locations") as string;
    const locations = JSON.parse(locationsJson);

    const doctorData = {
      id: Math.random().toString(36).substring(2, 10),
      firstName,
      lastName,
      gender: formData.get("gender"),
      email: formData.get("email"),
      phone: formData.get("phone"),
      planType: formData.get("planType"),
      specialty: formData.get("specialty") || undefined,
      bio: formData.get("bio"),
      image: imageUrl || undefined,
      password: "1234doc",
      locations: locations.map((loc: any) => ({
        ...loc,
        createdAt: new Date()
      })),
      createdAt: new Date(),
      updatedAt: new Date()
    };

    const doctor = new Doctor(doctorData);
    await doctor.save();

    return NextResponse.json(
      { success: true, data: doctor },
      { status: 201 }
    );
  } catch (error: any) {
    console.error("Registration error:", error);
    return NextResponse.json(
      {
        success: false,
        error: error.message || "Registration failed"
      },
      { status: 400 }
    );
  }
}


export async function GET(req: Request) {
  try {
    await dbConnect();
    const url = new URL(req.url);
    const type = url.searchParams.get("type");

    const formatLocation = (doctor: any) => {
      const primaryLoc = doctor.locations?.[0];
      return primaryLoc ? `${primaryLoc.city}, ${primaryLoc.state}` : "N/A";
    };

    if (type === "specialist" || type === "general") {
      const doctors = await Doctor.find({ planType: type })
        .select("id firstName lastName specialty gender image locations");

      return NextResponse.json(
        doctors.map((doc) => ({
          id: doc.id,
          name: `Dr. ${doc.firstName} ${doc.lastName}`,
          specialty: doc.specialty,
          gender: doc.gender,
          image: doc.image,
          location: doc.locations,
        }))
      );
    }

    // Default: Landing page — fetch 8 of each
    const [specialists, generalDoctors] = await Promise.all([
      Doctor.find({ planType: "specialist" })
        .limit(8)
        .select("id firstName lastName specialty image locations"),

      Doctor.find({ planType: "general" })
        .limit(8)
        .select("id firstName lastName image locations"),
    ]);

    return NextResponse.json({
      specialists: specialists.map((doc) => ({
        id: doc.id,
        name: `Dr. ${doc.firstName} ${doc.lastName}`,
        specialty: doc.specialty,
        image: doc.image,
        location: formatLocation(doc),
      })),
      generalDoctors: generalDoctors.map((doc) => ({
        id: doc.id,
        name: `Dr. ${doc.firstName} ${doc.lastName}`,
        image: doc.image,
        location: formatLocation(doc),
      })),
    });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
