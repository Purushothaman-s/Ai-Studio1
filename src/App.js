import React, { useState, useEffect } from "react";
import "./App.css";
import GlassDropdown from "./components/GlassDropdown";

async function generateImage(prompt, style) {
  const res = await fetch("http://localhost:5000/generate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ prompt, style }),
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export default function App() {
  const STYLES = ["Realistic", "3D", "Anime", "Digital Art", "Cinematic", "Painting"];
  const SURPRISE_PROMPTS = [
    "A neon cyberpunk city skyline at dawn",
    "A floating island with waterfalls and ancient trees",
    "A futuristic astronaut portrait",
    "A photorealistic tiger made of galaxies",
    "An origami dragon on a paper pagoda",
  ];

  const [prompt, setPrompt] = useState("");
  const [style, setStyle] = useState(STYLES[0]);
  const [loading, setLoading] = useState(false);
  const [images, setImages] = useState([]);
  const [theme, setTheme] = useState("dark");

  useEffect(() => {
    const stored = JSON.parse(localStorage.getItem("clipdrop_images") || "[]");
    setImages(stored);

    const savedTheme = localStorage.getItem("clipdrop_theme") || "dark";
    setTheme(savedTheme);
    document.documentElement.classList.toggle("dark", savedTheme === "dark");
  }, []);

  useEffect(() => {
    localStorage.setItem("clipdrop_images", JSON.stringify(images));
  }, [images]);

  const handleGenerate = async (usePrompt) => {
    const finalPrompt = usePrompt || prompt;
    if (!finalPrompt) return;
    setLoading(true);

    try {
      const result = await generateImage(finalPrompt, style);
      setImages((prev) => [
        { id: Date.now(), prompt: finalPrompt, style, dataUrl: result.imageBase64, fade: true },
        ...prev,
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleSurprise = () => {
    const p = SURPRISE_PROMPTS[Math.floor(Math.random() * SURPRISE_PROMPTS.length)];
    setPrompt(p);
    handleGenerate(p);
  };

  const toggleTheme = () => {
    const newTheme = theme === "dark" ? "light" : "dark";
    setTheme(newTheme);
    document.documentElement.classList.toggle("dark", newTheme === "dark");
    localStorage.setItem("clipdrop_theme", newTheme);
  };

  const downloadImage = (dataUrl) => {
    const a = document.createElement("a");
    a.href = dataUrl;
    a.download = "image.png";
    a.click();
  };

  return (
    <>
    <div className="min-h-screen p-8 transition-all duration-700 bg-gradient-to-br 
          from-[#e3e9ff] to-white dark:from-[#05050f] dark:to-black text-gray-900 dark:text-gray-100">

      {/* HEADER */}
      <header className="flex justify-between items-center mb-10">
        <h1 className="text-4xl font-bold tracking-wide bg-gradient-to-r 
                from-purple-400 to-blue-500 text-transparent bg-clip-text drop-shadow-lg">
           AI Studio
        </h1>

        <button
          onClick={toggleTheme}
          className="px-5 py-2 rounded-xl bg-white/30 dark:bg-white/10 
                backdrop-blur-xl shadow-md hover:scale-105 transition-all duration-300"
        >
          {theme === "dark" ? " ☀️" : " 🌙"}
        </button>
      </header>

      {/* CONTROL PANEL */}
      <div className="max-w-3xl mx-auto flex flex-col gap-4">

        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Describe the image you want..."
          className="p-5 rounded-2xl bg-white/40 dark:bg-white/10 backdrop-blur-2xl 
                border border-white/20 shadow-xl resize-none h-32
                focus:ring-2 focus:ring-purple-500 transition-all duration-500"
        />

        {/* STYLE */}

        <div className="flex justify-between items-center ">

        <select
        value={style}
        onChange={(e) => setStyle(e.target.value)}
        className="p-3 rounded-xl
            bg-white/40 dark:bg-black/40 
            text-black dark:text-white
            backdrop-blur-xl border border-white/10 shadow-lg cursor-pointer
            appearance-none"
>
  {STYLES.map((s) => (
    <option
      key={s}
      className="bg-white text-black dark:bg-[#1a1a1f] dark:text-white"
    >
      {s}
    </option>
  ))}
</select>

  {/* GLASS DROPDOWN */}

  <div className="p-10">
  <GlassDropdown />
  </div>


        <div className="flex gap-4">
          <button
            onClick={() => handleGenerate()}
            disabled={loading}
            className="px-6 py-3 rounded-xl bg-gradient-to-r from-purple-500 to-blue-500 
                  text-white font-semibold shadow-xl hover:scale-105 disabled:opacity-40
                  transition-transform duration-300"
          >
            {loading ? "Generating..." : "Generate"}
          </button>

          <button
            onClick={handleSurprise}
            className="px-6 py-3 rounded-xl bg-white/20 dark:bg-white/10 backdrop-blur-xl 
                  shadow-md hover:scale-105 transition-all duration-300"
          >
            Surprise Me 🎲
          </button>
        </div>
      </div>

      </div>

      {/* IMAGE GRID */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8 mt-10">
        {images.map((img) => (
          <div
            key={img.id}
            className={`p-3 rounded-2xl bg-white/10 backdrop-blur-xl shadow-2xl 
                  hover:scale-[1.02] transition-all duration-500 ${
                    img.fade ? "animate-fadeIn" : ""
                  }`}
          >
            <img
              src={img.dataUrl}
              alt=""
              className="rounded-xl w-full shadow-lg"
              onLoad={() => (img.fade = false)}
            />

            <button
              onClick={() => downloadImage(img.dataUrl)}
              className="mt-3 w-full px-4 py-2 rounded-xl bg-gradient-to-r 
                        from-purple-500 to-blue-500 text-white shadow-lg 
                        hover:scale-105 transition-all duration-300"
            >
              Download
            </button>
          </div>
        ))}
      </div>
    </div>
    
    </>
  );
}
