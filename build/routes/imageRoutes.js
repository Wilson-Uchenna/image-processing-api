"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const imageProcessor_1 = require("../imageProcessor");
const express_1 = __importDefault(require("express"));
const router = express_1.default.Router();
router.get("/processimage/:filename?", imageProcessor_1.processImageRequest);
exports.default = router;
//# sourceMappingURL=imageRoutes.js.map