// server.js (ESM version)
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import fetch from "node-fetch";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json({ limit: "20mb" }));

app.get("/", (req, res) => res.send("Backend is alive"));

app.post("/generate", async (req, res) => {
  try {
    const { prompt, style } = req.body || {};
    if (!prompt) {
      return res.status(400).json({ error: "Missing prompt" });
    }

    console.log("REQUEST /generate → prompt:", prompt, "style:", style);

    const clipdropUrl = "https://clipdrop-api.co/text-to-image/v1";

    const body = {
      prompt,
      // add extra params if needed later
    };

    const response = await fetch(clipdropUrl, {
      method: "POST",
      headers: {
        "x-api-key": process.env.CLIPDROP_API_KEY,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });

    console.log("ClipDrop status:", response.status);

    if (!response.ok) {
      const text = await response.text();
      console.error("ClipDrop returned error:", text);
      return res.status(500).json({
        error: "ClipDrop API error",
        status: response.status,
        body: text,
      });
    }

    const arrayBuffer = await response.arrayBuffer();
    const dataUrl = `data:image/png;base64,${Buffer.from(arrayBuffer).toString("base64")}`;

    console.log("Image generated. Sending to client.");
    return res.json({ imageBase64: dataUrl });

  } catch (err) {
    console.error("SERVER /generate EXCEPTION:", err);
    return res.status(500).json({ error: "Server error", message: err.message });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
