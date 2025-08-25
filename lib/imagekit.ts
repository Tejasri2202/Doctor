// @lib/imagekit.ts
import ImageKit from "imagekit";

const imagekit = new ImageKit({
  publicKey: process.env.IMAGEKIT_PUBLIC_KEY!,
  privateKey: process.env.IMAGEKIT_PRIVATE_KEY!,
  urlEndpoint: process.env.IMAGEKIT_URL_ENDPOINT!,
});

export const uploadToImageKit = async (
  fileBuffer: Buffer,
  fileName: string,
  folder: string,
  overwrite: boolean = true
): Promise<string> => {
  try {
    const response = await imagekit.upload({
      file: fileBuffer,
      fileName,
      folder,
      useUniqueFileName: false, // Keeps your custom filename
      overwriteFile: overwrite, // Allow overwriting existing files
    });
    return response.url;
  } catch (error) {
    console.error("ImageKit upload error:", error);
    throw new Error("Failed to upload file");
  }
};