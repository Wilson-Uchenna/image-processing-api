import request from "supertest";
import app from "../index";
import path from "path";
import fs from "fs-extra";
import { processImage } from "../utils/processImage";

describe("Image Processing API", () => {
  let testImage: string;
  const width = 300;
  const height = 200;
  const format = "jpg";
  const thumbsPath = path.join(__dirname, "../../thumbs");

  beforeAll(async () => {
    const assetsPath = path.join(__dirname, "../assets");

    try {
      const files = await fs.readdir(assetsPath);
      const imageFiles = files.filter((file) =>
        /\.(jpg|jpeg|png|webp|bmp|gif)$/i.test(file),
      );

      if (imageFiles.length === 0) {
        console.warn(
          "Warning: No images found in assets directory. Add at least one image.",
        );
        return;
      }

      testImage = imageFiles[0];
      console.log(`Using test image: ${testImage}`);
    } catch (err) {
      console.error("Error reading assets directory:", err);
    }
  });

  afterAll(async () => {
    const processedFilePath = path.join(thumbsPath, `${testImage}`);
    if (await fs.pathExists(processedFilePath)) {
      await fs.remove(processedFilePath);
    }
  });

  it("should return 400 if missing query parameters", async () => {
    const res = await request(app).get(`/api/processimage/${testImage}`);
    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: "Missing width or height parameter" });
  });

  it("should process an image and return the file", async () => {
    const res = await request(app).get(
      `/api/processimage/${testImage}?width=${width}&height=${height}&format=${format}`,
    );
    expect(res.status).toBe(200);
    expect(res.headers["content-type"]).toContain("image");
  });

  it("should return the cached image if it already exists", async () => {
    await request(app).get(
      `/api/processimage/${testImage}?width=${width}&height=${height}&format=${format}`,
    );
    const res = await request(app).get(
      `/api/processimage/${testImage}?width=${width}&height=${height}&format=${format}`,
    );
    expect(res.status).toBe(200);
    expect(res.headers["content-type"]).toContain("image");
  });
});

describe("Direct function call to processImageRequest", () => {
  const validFilePath = "fjord.jpg"; // make sure this exists
  const testWidth = 250;
  const testHeight = 250;
  const format = "jpg";

  let outputFilePath: string;

  beforeEach(() => {
    // 👇 build the correct expected output path
    outputFilePath = path.resolve(
      __dirname,
      "../../thumbs",
      `${path.parse(validFilePath).name}.${format}`,
    );
  });

  afterEach(async () => {
    if (await fs.pathExists(outputFilePath)) {
      await fs.remove(outputFilePath);
    }
  });

  it("should process the image without throwing an error", async () => {
    const result = await processImage(
      validFilePath,
      testWidth,
      testHeight,
      "jpg",
    );
    console.log("Result from processImage:", result); // 👈 log the return value

    await expectAsync(Promise.resolve(result)).toBeResolved(); // ensures it didn't throw
    expect(await fs.pathExists(outputFilePath)).toBeTrue(); // ensures file exists
  });

  it("should return null when processing a non-existent image", async () => {
    const invalidFilePath = path.resolve(
      __dirname,
      "../assets/does_not_exist.jpg",
    );
    const result = await processImage(
      invalidFilePath,
      testWidth,
      testHeight,
      "jpg",
    );
    expect(result).toBeNull(); // 👈 expected behavior on failure
  });

  it("should return null when given invalid dimensions", async () => {
    const result = await processImage(validFilePath, -100, -50, "jpg");
    expect(result).toBeNull();
  });
});
