"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const imageRoutes_1 = __importDefault(require("./routes/imageRoutes"));
const app = (0, express_1.default)();
const PORT = 5000;
app.use("/api", imageRoutes_1.default);
app.listen(PORT, () => {
    console.log(`server running at https://localhost:${PORT}`);
});
exports.default = app;
//# sourceMappingURL=index.js.map