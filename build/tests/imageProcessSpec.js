"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const supertest_1 = __importDefault(require("supertest"));
const index_1 = __importDefault(require("../index"));
const path_1 = __importDefault(require("path"));
const fs_extra_1 = __importDefault(require("fs-extra"));
const processImage_1 = require("../utils/processImage");
describe("Image Processing API", () => {
    let testImage;
    const width = 300;
    const height = 200;
    const format = "jpg";
    const thumbsPath = path_1.default.join(__dirname, "../../thumbs");
    beforeAll(async () => {
        const assetsPath = path_1.default.join(__dirname, "../assets");
        try {
            const files = await fs_extra_1.default.readdir(assetsPath);
            const imageFiles = files.filter((file) => /\.(jpg|jpeg|png|webp|bmp|gif)$/i.test(file));
            if (imageFiles.length === 0) {
                console.warn("Warning: No images found in assets directory. Add at least one image.");
                return;
            }
            testImage = imageFiles[0];
            console.log(`Using test image: ${testImage}`);
        }
        catch (err) {
            console.error("Error reading assets directory:", err);
        }
    });
    afterAll(async () => {
        const processedFilePath = path_1.default.join(thumbsPath, `${testImage}`);
        if (await fs_extra_1.default.pathExists(processedFilePath)) {
            await fs_extra_1.default.remove(processedFilePath);
        }
    });
    it("should return 400 if missing query parameters", async () => {
        const res = await (0, supertest_1.default)(index_1.default).get(`/api/processimage/${testImage}`);
        expect(res.status).toBe(400);
        expect(res.body).toEqual({ error: "Missing width or height parameter" });
    });
    it("should process an image and return the file", async () => {
        const res = await (0, supertest_1.default)(index_1.default).get(`/api/processimage/${testImage}?width=${width}&height=${height}&format=${format}`);
        expect(res.status).toBe(200);
        expect(res.headers["content-type"]).toContain("image");
    });
    it("should return the cached image if it already exists", async () => {
        await (0, supertest_1.default)(index_1.default).get(`/api/processimage/${testImage}?width=${width}&height=${height}&format=${format}`);
        const res = await (0, supertest_1.default)(index_1.default).get(`/api/processimage/${testImage}?width=${width}&height=${height}&format=${format}`);
        expect(res.status).toBe(200);
        expect(res.headers["content-type"]).toContain("image");
    });
});
describe("Direct function call to processImageRequest", () => {
    const validFilePath = "fjord.jpg"; // make sure this exists
    const testWidth = 250;
    const testHeight = 250;
    const format = "jpg";
    let outputFilePath;
    beforeEach(() => {
        // 👇 build the correct expected output path
        outputFilePath = path_1.default.resolve(__dirname, "../../thumbs", `${path_1.default.parse(validFilePath).name}.${format}`);
    });
    afterEach(async () => {
        if (await fs_extra_1.default.pathExists(outputFilePath)) {
            await fs_extra_1.default.remove(outputFilePath);
        }
    });
    it("should process the image without throwing an error", async () => {
        const result = await (0, processImage_1.processImage)(validFilePath, testWidth, testHeight, "jpg");
        console.log("Result from processImage:", result); // 👈 log the return value
        await expectAsync(Promise.resolve(result)).toBeResolved(); // ensures it didn't throw
        expect(await fs_extra_1.default.pathExists(outputFilePath)).toBeTrue(); // ensures file exists
    });
    it("should return null when processing a non-existent image", async () => {
        const invalidFilePath = path_1.default.resolve(__dirname, "../assets/does_not_exist.jpg");
        const result = await (0, processImage_1.processImage)(invalidFilePath, testWidth, testHeight, "jpg");
        expect(result).toBeNull(); // 👈 expected behavior on failure
    });
    it("should return null when given invalid dimensions", async () => {
        const result = await (0, processImage_1.processImage)(validFilePath, -100, -50, "jpg");
        expect(result).toBeNull();
    });
});
//# sourceMappingURL=imageProcessSpec.js.map