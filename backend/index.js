import express from 'express';
import fetch from 'node-fetch';
import cors from 'cors';
import dotenv from 'dotenv';

dotenv.config();
const app = express();
app.use(cors());
app.use(express.json({ limit: '10mb' }));

const CLIPDROP_API_KEY = process.env.CLIPDROP_API_KEY;

app.post('/api/generate', async (req, res) => {
  const { prompt, style } = req.body;
  try {
    const response = await fetch('https://clipdrop-api.co/text-to-image/v1', {
      method: 'POST',
      headers: { 'x-api-key': CLIPDROP_API_KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt: `${prompt} --style ${style}`, width: 1024, height: 1024, samples: 1 })
    });
    if (!response.ok) return res.status(response.status).send(await response.text());
    const arrayBuffer = await response.arrayBuffer();
    const base64 = Buffer.from(arrayBuffer).toString('base64');
    const mime = response.headers.get('content-type') || 'image/jpeg';
    res.json({ imageBase64: `data:${mime};base64,${base64}` });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`Backend running on port ${PORT}`));
