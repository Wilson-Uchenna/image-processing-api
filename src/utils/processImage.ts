import sharp from "sharp";
import path from "path";
import fs from "fs-extra";

const imagesPath = path.join(__dirname, "../../assets");

export const processImage = async (
  filename: string,
  width: number,
  height: number,
  format: string,
): Promise<string | null> => {
  try {
    const inputPath = path.join(imagesPath, filename);

    if (!fs.existsSync(inputPath)) {
      console.error(`❌ File not found: ${inputPath}`);
      return null;
    }

    // ✅ Check if the processed image already exists
    const outputFileName = `${path.parse(filename).name}-${width}x${height}`;
    const outputPath = path.join(imagesPath, outputFileName);

    if (fs.existsSync(outputPath)) {
      console.log(`✅ Cached image found: ${outputFileName}`);
      return outputFileName; // Return cached image
    }

    // ✅ Process the image if not cached
    console.log(`🛠️ Processing image: ${filename}`);
    await sharp(inputPath)
      .resize(width, height)
      .toFormat("jpg")
      .toFile(outputPath);

    console.log(`✅ Image processed: ${outputFileName}`);
    return outputFileName;
  } catch (error) {
    console.error("❌ Error processing image:", error);
    return null;
  }
};
