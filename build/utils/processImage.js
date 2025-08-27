"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.processImage = void 0;
const sharp_1 = __importDefault(require("sharp"));
const path_1 = __importDefault(require("path"));
const fs_extra_1 = __importDefault(require("fs-extra"));
const imagesPath = path_1.default.join(__dirname, "../../assets");
const processImage = async (filename, width, height, format) => {
    if (!filename)
        return null;
    if (!width || !height)
        return null;
    if (width <= 0 || height <= 0)
        return null; // 👈 new check
    if (!format)
        return null;
    try {
        const inputPath = path_1.default.join(imagesPath, filename);
        if (!fs_extra_1.default.existsSync(inputPath)) {
            console.error(`❌ File not found: ${inputPath}`);
            return null;
        }
        // ✅ Check if the processed image already exists
        const outputFileName = `${path_1.default.parse(filename).name}`;
        const outputPath = path_1.default.join(imagesPath, outputFileName);
        if (fs_extra_1.default.existsSync(outputPath)) {
            console.log(`✅ Cached image found: ${outputFileName}`);
            return outputFileName; // Return cached image
        }
        // ✅ Process the image if not cached
        console.log(`🛠️ Processing image: ${filename}`);
        await (0, sharp_1.default)(inputPath)
            .resize(width, height)
            .toFormat(format)
            .toFile(outputPath);
        console.log(`✅ Image processed: ${outputFileName}`);
        return outputFileName;
    }
    catch (error) {
        console.error("❌ Error processing image:", error);
        return null;
    }
};
exports.processImage = processImage;
//# sourceMappingURL=processImage.js.map