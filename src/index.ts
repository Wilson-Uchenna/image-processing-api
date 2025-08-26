import express from "express";
import imageRoutes from "./routes/imageRoutes";

const app = express();
const PORT = 5000;

app.use("/api", imageRoutes);

app.listen(PORT, () => {
  console.log(`server running at https://localhost:${PORT}`);
});

export default app;
