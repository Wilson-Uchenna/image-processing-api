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
    const processedFilePath = path.join(
      thumbsPath,
      `${testImage}-${width}x${height}.${format}`,
    );
    if (await fs.pathExists(processedFilePath)) {
      await fs.remove(processedFilePath);
    }
  });

  it("should return 400 if missing query parameters", async () => {
    const res = await request(app).get(`/api/processimage/${testImage}`);
    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: "Missing query parameters" });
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
  const testFilePath = "../assets/fjord.jpg"; // make sure this exists
  const testThumbPath = "../../thumbs/fjord_test.jpg";
  const testWidth = 250;
  const testHeight = 250;

  afterEach(async () => {
    if (await fs.pathExists(testThumbPath)) {
      await fs.remove(testThumbPath);
    }
  });

  it("should process the image without throwing an error", async () => {
    await expectAsync(
      processImage(testFilePath, testWidth, testHeight, testThumbPath)
    ).toBeResolved();
  });
});
