import { processImageRequest } from "../imageProcessor";
import express from "express";
const router = express.Router();

router.get(
  "/processimage/:filename?",
  processImageRequest as express.RequestHandler,
);

export default router;
