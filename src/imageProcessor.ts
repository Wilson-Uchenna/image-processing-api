import { Request, Response } from "express";
import { processImage } from "./utils/processImage";
import path from "path";
import fs from "fs-extra";

const imagesPath = path.join(__dirname, "../assets");
const thumbsPath = path.join(__dirname, "../thumbs");

export const processImageRequest = async (req: Request, res: Response): Promise<void> => {
  const { filename } = req.params;
  const { width, height, format } = req.query;
  console.log(filename);

  if (!width || !height || !format) {
    res.status(400).json({ error: "Missing query parameters" });
    return
  }

  const processedFileName = `${filename}-${width}x${height}.${format}`;
  const thumbFilePath = path.resolve(thumbsPath, processedFileName);

  try {
    if (await fs.pathExists(thumbFilePath)) {
      console.log("Serving cached image:", processedFileName);
      return res.sendFile(thumbFilePath);
    }

    const processedFileNameFunction: string | null = await processImage(
      filename,
      parseInt(width as string),
      parseInt(height as string),
      format as string,
    );

    if (!processedFileNameFunction) {
      res.status(404).json({ error: "Image Processing Failed" });
      return
    }
    const processedFilePath: string = path.resolve(
      imagesPath,
      processedFileNameFunction,
    );

    // Ensure the thumbs directory exists
    await fs.ensureDir(thumbsPath);

    // Move processed file to thumbs directory
    await fs.move(processedFilePath, thumbFilePath, { overwrite: true });

    // Send the cached/moved image
    res.sendFile(thumbFilePath);
  } catch (error: unknown) {
    console.error("Error processing image:", error);
    res.status(500).json({ error: "Error processing image" });
  }
};
