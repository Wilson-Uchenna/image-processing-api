import { Request, Response } from "express";
import { processImage } from "./utils/processImage";
import path from "path";
import fs from "fs-extra";

const imagesPath = path.join(__dirname, "../assets");
const thumbsPath = path.join(__dirname, "../thumbs");

export const processImageRequest = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const { filename } = req.params as { filename?: string };
  const { width, height, format } = req.query as {
    width?: string;
    height?: string;
    format?: string;
  };
  console.log(filename);

  if (!filename) {
    res.status(400).json({ error: "Missing filename parameter" });
    return;
  }
  if (!width || !height) {
    res.status(400).json({ error: "Missing width or height parameter" });
    return;
  }
  if (!format) {
    res.status(400).json({ error: "Missing format parameter" });
    return;
  }

  // ✅ Validate width & height
  const parsedWidth: number = parseInt(width, 10);
  const parsedHeight: number = parseInt(height, 10);

  if (isNaN(parsedWidth) || isNaN(parsedHeight)) {
    res.status(400).json({ error: "Width and height must be valid numbers" });
    return;
  }
  if (parsedWidth <= 0 || parsedHeight <= 0) {
    res.status(400).json({
      error: "Width and height must be greater than zero",
    });
    return;
  }

  const processedFileName = `${filename}`;
  const thumbFilePath = path.resolve(thumbsPath, processedFileName);

  try {
    const originalFilePath: string = path.resolve(imagesPath, filename);
    if (!(await fs.pathExists(originalFilePath))) {
      res.status(404).json({ error: `Image file '${filename}' not found` });
      return;
    }

    if (await fs.pathExists(thumbFilePath)) {
      console.log("Serving cached image:", processedFileName);
      return res.sendFile(thumbFilePath);
    }

    const processedFileNameFunction: string | null = await processImage(
      filename,
      parsedWidth,
      parsedHeight,
      format,
    );

    if (!processedFileNameFunction) {
      res.status(404).json({ error: "Image Processing Failed" });
      return;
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
