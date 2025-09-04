/*
  Pollinations Image Generator — Futuristic Edition
  -------------------------------------------------
  Features:
    - Prompt input
    - Generate via Pollinations API
    - Download button
    - Bold, epic, futuristic Tailwind styling

  Usage:
    - Paste into src/App.jsx
    - Ensure TailwindCSS is configured
    - Run `npm run dev`
*/

import React, { useState } from 'react';

export default function App() {
  const [prompt, setPrompt] = useState('');
  const [imageUrl, setImageUrl] = useState(null);
  const [blobUrl, setBlobUrl] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const buildPollinationsUrl = (p) => {
    return `https://image.pollinations.ai/prompt/${encodeURIComponent(p)}`;
  };

  async function generate() {
    setError(null);
    if (!prompt.trim()) {
      setError('Type a prompt — let the AI forge your vision.');
      return;
    }

    setLoading(true);
    const url = buildPollinationsUrl(prompt.trim());

    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);

      const contentType = res.headers.get('content-type') || '';
      if (contentType.startsWith('image/')) {
        const blob = await res.blob();
        const oUrl = URL.createObjectURL(blob);
        if (blobUrl) URL.revokeObjectURL(blobUrl);
        setBlobUrl(oUrl);
        setImageUrl(oUrl);
      } else {
        setImageUrl(url);
        if (blobUrl) {
          URL.revokeObjectURL(blobUrl);
          setBlobUrl(null);
        }
      }
    } catch (err) {
      console.error('generate error', err);
      setImageUrl(url);
      setError('Could not fetch image blob (possible CORS). Using image URL fallback.');
    } finally {
      setLoading(false);
    }
  }

  async function downloadCurrent() {
    if (!imageUrl && !prompt) return;
    if (blobUrl) {
      const a = document.createElement('a');
      a.href = blobUrl;
      a.download = 'pollinations.png';
      document.body.appendChild(a);
      a.click();
      a.remove();
      return;
    }

    setLoading(true);
    try {
      const fetchUrl = imageUrl || buildPollinationsUrl(prompt);
      const res = await fetch(fetchUrl);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const blob = await res.blob();
      const temporaryUrl = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = temporaryUrl;
      a.download = 'pollinations.png';
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(temporaryUrl);
    } catch (err) {
      console.error('download error', err);
      setError('Download failed. Try opening the image and saving manually.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-black via-gray-900 to-indigo-950 p-6 flex items-center justify-center font-sans">
      <div className="w-full max-w-4xl bg-black/60 backdrop-blur-2xl rounded-3xl p-8 shadow-[0_0_40px_rgba(0,0,255,0.4)] border border-indigo-500/30">
        <header className="text-center mb-8">
          <h1 className="text-4xl md:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-purple-500 to-pink-500 drop-shadow-lg">
            Image Forge
          </h1>
          <p className="mt-2 text-gray-400 text-lg tracking-wide">
            Conjure visions from words — bold, epic, and futuristic.
          </p>
        </header>

        <main>
          <label className="block text-sm text-indigo-300 mb-2 font-semibold uppercase tracking-wider">Prompt</label>
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            rows={4}
            className="w-full rounded-xl p-4 bg-black/40 border border-indigo-600/40 focus:border-cyan-400 focus:ring-2 focus:ring-cyan-500 placeholder:text-gray-500 text-white transition"
            placeholder={'e.g. "cyberpunk city glowing in neon rain, ultra realistic, 8k"'}
          />

          <div className="flex gap-4 mt-5">
            <button
              onClick={generate}
              disabled={loading}
              className="px-6 py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-500 hover:opacity-90 disabled:opacity-50 font-bold uppercase tracking-wide shadow-lg"
            >
              {loading ? 'Forging…' : 'Generate'}
            </button>

            <button
              onClick={() => { setPrompt(''); setImageUrl(null); setError(null); }}
              className="px-6 py-3 rounded-xl bg-gray-800 hover:bg-gray-700 font-semibold tracking-wide"
            >
              Clear
            </button>

            <button
              onClick={downloadCurrent}
              disabled={loading || !imageUrl}
              className="ml-auto px-6 py-3 rounded-xl bg-gradient-to-r from-green-500 to-emerald-600 hover:opacity-90 disabled:opacity-50 font-bold uppercase tracking-wide shadow-lg"
            >
              Download
            </button>
          </div>

          {error && <div className="mt-4 text-sm text-red-400 font-semibold">{error}</div>}

          <div className="mt-8">
            <h2 className="text-xl font-bold mb-3 text-cyan-300 uppercase tracking-widest">Result</h2>
            <div className="w-full min-h-[300px] rounded-2xl bg-gradient-to-br from-gray-900 to-black border border-indigo-700/40 flex items-center justify-center overflow-hidden shadow-inner">
              {loading && <div className="text-gray-400 animate-pulse">Generating — the forge is burning…</div>}
              {!loading && imageUrl && (
                <img src={imageUrl} alt={prompt} className="object-contain max-h-[520px] drop-shadow-[0_0_20px_rgba(0,255,255,0.6)]" />
              )}
              {!loading && !imageUrl && (
                <div className="text-gray-600">No image yet — ignite it with your imagination.</div>
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}