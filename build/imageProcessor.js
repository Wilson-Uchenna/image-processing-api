"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.processImageRequest = void 0;
const processImage_1 = require("./utils/processImage");
const path_1 = __importDefault(require("path"));
const fs_extra_1 = __importDefault(require("fs-extra"));
const imagesPath = path_1.default.join(__dirname, "../assets");
const thumbsPath = path_1.default.join(__dirname, "../thumbs");
const processImageRequest = async (req, res) => {
    const { filename } = req.params;
    const { width, height, format } = req.query;
    console.log(filename);
    if (!width || !height || !format) {
        return res.status(400).json({ error: "Missing query parameters" });
    }
    const processedFileName = `${filename}-${width}x${height}.${format}`;
    const thumbFilePath = path_1.default.resolve(thumbsPath, processedFileName);
    try {
        if (await fs_extra_1.default.pathExists(thumbFilePath)) {
            console.log("Serving cached image:", processedFileName);
            return res.sendFile(thumbFilePath);
        }
        const processedFileNameFunction = await (0, processImage_1.processImage)(filename, parseInt(width), parseInt(height), format);
        if (!processedFileNameFunction) {
            return res.status(404).json({ error: "Image Processing Failed" });
        }
        const processedFilePath = path_1.default.resolve(imagesPath, processedFileNameFunction);
        // Ensure the thumbs directory exists
        await fs_extra_1.default.ensureDir(thumbsPath);
        // Move processed file to thumbs directory
        await fs_extra_1.default.move(processedFilePath, thumbFilePath, { overwrite: true });
        // Send the cached/moved image
        res.sendFile(thumbFilePath);
    }
    catch (error) {
        console.error("Error processing image:", error);
        res.status(500).json({ error: "Error processing image" });
    }
};
exports.processImageRequest = processImageRequest;
//# sourceMappingURL=imageProcessor.js.map