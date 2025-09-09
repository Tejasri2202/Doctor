import { NextResponse } from "next/server";

import path from "path";
import dbConnect from "@lib/dbConnect";
import Doctor from "@models/DoctorSchema";
import { uploadToImageKit } from "@lib/imagekit";

const uploadImage = async (
  file: File,
  firstName: string,
  lastName: string
): Promise<string> => {
  try {
    // Validate file type
    const validExtensions = [".jpg", ".jpeg", ".png", ".avif"];
    const ext = path.extname(file.name).toLowerCase();
    if (!validExtensions.includes(ext)) {
      throw new Error("Only image files are allowed (jpg, jpeg, png, avif)");
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const timestamp = Date.now();
    const cleanFirst = firstName.toLowerCase().replace(/\s+/g, "_");
    const cleanLast = lastName.toLowerCase().replace(/\s+/g, "_");

    const filename = `${cleanFirst}_${cleanLast}_${timestamp}${ext}`;
    // const uploadDir = path.join(process.cwd(), "public/uploads/doctors");

    // // Create directory if it doesn't exist
    // //await mkdir(uploadDir, { recursive: true });

    // const filePath = path.join(uploadDir, filename);
    // await writeFile(filePath, buffer);
    //return `/uploads/doctors/${filename}`;
    const imageUrl = await uploadToImageKit(buffer, filename, "doctors");
    return imageUrl;
  } catch (error) {
    console.error("Error uploading image:", error);
    throw new Error("Image upload failed");
  }
};

export async function POST(request: Request) {
  await dbConnect();

  try {
    const formData = await request.formData();

    // 1. Validate Required Fields
    const requiredFields = [
      "firstName",
      "lastName",
      "gender",
      "phone",
      "clinicphone",
      "planType",
      "password",
      "bio",
      "qualification",
      "experience",
    ];
    const missingFields = requiredFields.filter(
      (field) => !formData.get(field)
    );

    if (missingFields.length > 0) {
      return NextResponse.json(
        {
          success: false,
          error: `Missing required fields: ${missingFields.join(", ")}`,
        },
        { status: 400 }
      );
    }

    // 2. Handle email - check only if it exists and is not empty
    const email = formData.get("email")?.toString().trim();
    const phone = formData.get("phone") as string;

    // Build query for existing doctor - only check email if it's not empty
    const query: any = { phone }; // Always check phone

    if (email && email !== "") {
      query.$or = [{ email }, { phone }];
    } else {
      query.phone = phone;
    }

    // Check if doctor exists
    const existingDoctor = await Doctor.findOne(query);

    if (existingDoctor) {
      let errorMessage = "";
      if (existingDoctor.email === email && email && email !== "") {
        errorMessage = "Email already in use";
      } else if (
        existingDoctor.phone === phone ||
        existingDoctor.clinicPhone === phone
      ) {
        errorMessage = "Phone already in use";
      }
      console.log("Registration error:", errorMessage);
      return NextResponse.json(
        { success: false, error: errorMessage },
        { status: 400 }
      );
    }

    // 3. Validate Specialist Requirement
    const planType = formData.get("planType") as string;
    if (planType === "specialist" && !formData.get("specialty")) {
      return NextResponse.json(
        { success: false, error: "Specialty is required for specialists" },
        { status: 400 }
      );
    }

    // 4. Handle Socials Conditionally
    const socials: Record<string, string> = {};
    ["instagram", "facebook", "linkedin"].forEach((platform) => {
      const value = formData.get(`socials.${platform}`);
      if (value && typeof value === "string" && value.trim() !== "") {
        socials[platform] = value.trim();
      }
    });
    // 5. Prepare Doctor Data (without image first)
    const doctorData: any = {
      id: Math.random().toString(36).substring(2, 10),
      firstName: formData.get("firstName") as string,
      lastName: formData.get("lastName") as string,
      gender: formData.get("gender") as string,
      phone: formData.get("phone") as string,
      clinicPhone: formData.get("clinicphone") as string,
      planType: planType,
      specialty: formData.get("specialty")?.toString(),
      bio: formData.get("bio")?.toString(),
      qualification: formData.get("qualification")?.toString(),
      experience: formData.get("experience")
        ? Number(formData.get("experience"))
        : undefined,
      password: formData.get("password") as string,
      ...(Object.keys(socials).length > 0 && { socials }),
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    // Only add email if it exists and is not empty
    if (email && email !== "") {
      doctorData.email = email;
    }

    // 6. Handle Image Upload (only after all validations pass)
    // const imageFile = formData.get("image") as File | null;
    // if (imageFile) {
    //   doctorData.image = await uploadImage(
    //     imageFile,
    //     doctorData.firstName,
    //     doctorData.lastName
    //   );
    // }

    // 7. Handle Locations
    const locationsJson = formData.get("locations");
    if (locationsJson) {
      try {
        doctorData.locations = JSON.parse(locationsJson.toString()).map(
          (loc: any) => ({
            ...loc,
            createdAt: new Date(),
          })
        );
      } catch (e) {
        console.error("Error parsing locations:", e);
      }
    }

    // 8. Handle schedule
    const schedulesJson = formData.get("schedule");
    if (schedulesJson) {
      try {
        doctorData.schedule = JSON.parse(schedulesJson.toString()).map(
          (item: any) => ({
            ...item,
            createdAt: new Date(),
          })
        );
      } catch (e) {
        console.error("Error parsing schedule:", e);
      }
    }

    // 9. Create Doctor
    const doctor = new Doctor(doctorData);
    await doctor.save();

    // 10. Return Success (without sensitive data)
    return NextResponse.json(
      {
        success: true,
        data: {
          id: doctor.id,
          firstName: doctor.firstName,
          lastName: doctor.lastName,
          email: doctor.email,
          image: doctor.image,
        },
        message: "Doctor registered successfully",
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error("Registration error:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Registration failed",
      },
      { status: 500 }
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

    // Base query to exclude pending doctorss
    const baseQuery = { status: { $ne: "pending" } };

    if (type === "specialist" || type === "general") {
      // Add planType filter to the base query
      const doctors = await Doctor.find({
        ...baseQuery,
        planType: type,
      }).select(
        "id firstName lastName specialty gender image locations status"
      );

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
      Doctor.find({
        ...baseQuery,
        planType: "specialist",
      })
        .limit(8)
        .select(
          "id firstName lastName specialty image locations experience status"
        ),

      Doctor.find({
        ...baseQuery,
        planType: "general",
      })
        .limit(8)
        .select("id firstName lastName image locations experience status"),
    ]);

    return NextResponse.json({
      specialists: specialists.map((doc) => ({
        id: doc.id,
        name: `Dr. ${doc.firstName} ${doc.lastName}`,
        specialty: doc.specialty,
        image: doc.image,
        experience: doc.experience,
        location: formatLocation(doc),
      })),
      generalDoctors: generalDoctors.map((doc) => ({
        id: doc.id,
        name: `Dr. ${doc.firstName} ${doc.lastName}`,
        image: doc.image,
        experience: doc.experience,
        location: formatLocation(doc),
      })),
    });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  await dbConnect();

  try {
    // Get the update data from request body including the ID
    const { id, ...updateData } = await request.json();

    // Validate required fields
    if (!id) {
      return NextResponse.json(
        { success: false, message: "Doctor ID is required" },
        { status: 400 }
      );
    }

    // Find and update the doctor using your custom id field
    const updatedDoctor = await Doctor.findOneAndUpdate(
      { id }, // Query by your custom id field
      { $set: updateData },
      { new: true, runValidators: true }
    );

    if (!updatedDoctor) {
      return NextResponse.json(
        { success: false, message: "Doctor not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { success: true, data: updatedDoctor },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error updating doctor:", error);
    return NextResponse.json(
      { success: false, message: "Error updating doctor" },
      { status: 500 }
    );
  }
}
