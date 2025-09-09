import dbConnect from "@lib/dbConnect";
import { uploadToImageKit } from "@lib/imagekit";
import CategorySchema from "@models/CategorySchema";
import { NextRequest, NextResponse } from "next/server";
import { getExtension } from "utils/helpers";

// GET all categories
export async function GET(request: NextRequest) {
  try {
    await dbConnect();
    const categories = await CategorySchema.find({});
    return NextResponse.json(categories, { status: 200 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// POST create category
export async function POST(request: NextRequest) {
  try {
    await dbConnect();
    const formData = await request.formData();

    const title = formData.get("title") as string;
    const description = formData.get("description") as string;
    const imageFile = formData.get("image") as File | null;
    if (!description || !title || !imageFile) {
      return NextResponse.json(
        {
          success: false,
          message: "Some fields are missing",
        },
        { status: 400 }
      );
    }
    let imageUrl = "";

    // Handle image upload if provided
    if (imageFile && imageFile.size > 0) {
      try {
        const buffer = Buffer.from(await imageFile.arrayBuffer());
        const extension = getExtension(imageFile.name);
        const fileName = `${title}_${extension}`;
        imageUrl = await uploadToImageKit(buffer, fileName, "categories");

        if (!imageUrl) {
          return NextResponse.json(
            { success: false, message: "Failed to upload image" },
            { status: 500 }
          );
        }
      } catch (uploadError) {
        return NextResponse.json(
          { success: false, message: "Error uploading image" },
          { status: 500 }
        );
      }
    }
    const newCategory = await CategorySchema.create({
      title,
      description,
      image: imageUrl || "",
    });

    return NextResponse.json(
      { success: true, category: newCategory },
      { status: 201 }
    );
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
