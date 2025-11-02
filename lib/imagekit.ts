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

export const deleteFileFromImageKit = async (
  fileid: string
): Promise<boolean> => {
  try {
    console.log(`Deleting file from ImageKit: ${fileid}`);

    await imagekit.deleteFile("gallery/" + fileid);
    console.log(`Successfully deleted: ${fileid}`);
    return true;
  } catch (error: any) {
    if (error?.$ResponseMetadata?.httpStatusCode === 404) {
      console.log(`File ${fileid} not found in ImageKit, continuing...`);
      return true;
    }

    console.error("Error deleting file from ImageKit:", error);
    return false;
  }
};
