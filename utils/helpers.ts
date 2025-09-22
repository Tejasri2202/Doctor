import { uploadToImageKit } from "@lib/imagekit";

export const formatDate = (date: Date) => {
  // Format date as MM/DD/YYYY
  return new Intl.DateTimeFormat("en-US").format(new Date(date));
};

export const getExtension = (filename: string) => {
  return filename.substring(filename.lastIndexOf("."));
};

export const generateRandomDigits = (length: number): string => {
  const digits = "0123456789";
  let result = "";
  for (let i = 0; i < length; i++) {
    result += digits.charAt(Math.floor(Math.random() * digits.length));
  }
  return result;
};

/**
 * Uploads a file to ImageKit and returns its URL
 * @param file - The File object from formData
 * @param folder - Target folder in ImageKit (e.g. "blogs", "doctors")
 * @param prefix - Optional prefix for filename (e.g. doctorId, blogId)
 */
export async function handleImageUpload(
  file: File,
  folder: string,
  prefix?: string,
  overwrite: boolean = false
): Promise<string | null> {
  if (!file || file.size === 0) return null;

  try {
    const buffer = Buffer.from(await file.arrayBuffer());
    const extension = getExtension(file.name);

    let fileName: string;
    if (overwrite && prefix) {
      fileName = `${prefix}${extension}`; // overwrite style
    } else {
      const randomDigits = generateRandomDigits(8);
      fileName = `${prefix ? prefix + "_" : ""}${randomDigits}${extension}`;
    }
    console.log(fileName);
    const imageUrl = await uploadToImageKit(buffer, fileName, folder);
    return imageUrl || null;
  } catch (error) {
    console.error("Error in handleImageUpload:", error);
    return null;
  }
}
