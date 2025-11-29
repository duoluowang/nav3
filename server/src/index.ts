import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import path from "path";
import fs from "fs";
import { PORT, UPLOADS_DIR } from "./config";
import routes from "./routes";

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

const devOrigin = process.env.DEV_ORIGIN || "http://localhost:5173";
app.use(
  cors({
    origin: devOrigin,
    credentials: true,
  })
);

app.use("/uploads/icons", express.static(UPLOADS_DIR));
const publicDir = path.join(process.cwd(), "server", "public");
if (!fs.existsSync(publicDir)) fs.mkdirSync(publicDir, { recursive: true });
app.use("/public", express.static(publicDir));

app.use("/api", routes);

const clientDist = path.join(process.cwd(), "client", "dist");
if (fs.existsSync(clientDist)) {
  app.use(express.static(clientDist));
  app.get("*", (req, res) => {
    res.sendFile(path.join(clientDist, "index.html"));
  });
}

app.listen(PORT, () => {});
