import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import axios from "axios";
import dotenv from "dotenv";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Moises.ai API Proxy
  const MOISES_API_URL = "https://api.moises.ai/v1";
  const MOISES_API_KEY = process.env.MOISES_API_KEY;

  app.post("/api/process", async (req, res) => {
    try {
      const { audioUrl, title } = req.body;

      if (!MOISES_API_KEY || MOISES_API_KEY === "YOUR_MOISES_API_KEY") {
        return res.status(500).json({ error: "MOISES_API_KEY is not configured. Please add it to your environment variables." });
      }

      // 1. Create a job on Moises.ai
      const response = await axios.post(
        `${MOISES_API_URL}/stems`,
        {
          name: title,
          input: audioUrl,
          workflow: "moises/stems-4", // 4 stems: vocals, drums, bass, other
        },
        {
          headers: {
            Authorization: MOISES_API_KEY,
            "Content-Type": "application/json",
          },
        }
      );

      res.json(response.data);
    } catch (error: any) {
      console.error("Moises.ai error:", error.response?.data || error.message);
      const errorMessage = error.response?.data?.message || error.message || "Failed to process audio";
      res.status(500).json({ error: errorMessage });
    }
  });

  app.get("/api/status/:jobId", async (req, res) => {
    try {
      const { jobId } = req.params;

      if (!MOISES_API_KEY || MOISES_API_KEY === "YOUR_MOISES_API_KEY") {
        return res.status(500).json({ error: "MOISES_API_KEY is not configured" });
      }

      const response = await axios.get(`${MOISES_API_URL}/jobs/${jobId}`, {
        headers: {
          Authorization: MOISES_API_KEY,
        },
      });

      res.json(response.data);
    } catch (error: any) {
      console.error("Moises.ai status error:", error.response?.data || error.message);
      res.status(500).json({ error: "Failed to get job status" });
    }
  });

  // Audio Proxy to avoid CORS issues
  app.get("/api/proxy-audio", async (req, res) => {
    try {
      const { url } = req.query;
      if (!url || typeof url !== "string") {
        return res.status(400).send("URL is required");
      }

      const response = await axios.get(url, {
        responseType: "stream",
        headers: {
          "Referer": "https://api.moises.ai/",
          "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36"
        }
      });

      // Forward headers
      res.setHeader("Content-Type", response.headers["content-type"] || "audio/mpeg");
      res.setHeader("Content-Length", response.headers["content-length"] || "");
      res.setHeader("Accept-Ranges", "bytes");

      response.data.pipe(res);
    } catch (error: any) {
      console.error("Proxy error:", error.message);
      res.status(500).send("Failed to proxy audio");
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
