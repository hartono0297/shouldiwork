"use client";

import { useState, useEffect } from "react";

type AppState = "idle" | "loading" | "result";
type Verdict = "YES" | "NO" | null;

const SUSPENSE_QUOTES = [
  "Checking your LinkedIn for any signs of talent...",
  "Consulting the ghosts of your unpaid bills...",
  "Analyzing the weight of your laziness...",
  "Calculating the probability of you actually focusing...",
  "Reviewing your embarrassing browser history...",
];

export default function Home() {
  const [appState, setAppState] = useState<AppState>("idle");
  const [loadingQuoteIndex, setLoadingQuoteIndex] = useState(0);
  const [verdict, setVerdict] = useState<Verdict>(null);
  const [roast, setRoast] = useState<string>("");

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (appState === "loading") {
      interval = setInterval(() => {
        setLoadingQuoteIndex((prev) => (prev + 1) % SUSPENSE_QUOTES.length);
      }, 1500);
    }
    return () => clearInterval(interval);
  }, [appState]);

  const handleAsk = async () => {
    setAppState("loading");
    setLoadingQuoteIndex(0);

    // Minimum 1.5s suspense
    const startTime = Date.now();

    try {
      const res = await fetch("/api/judge", { method: "POST" });
      const data = await res.json();

      const elapsed = Date.now() - startTime;
      const remainingTime = Math.max(1500 - elapsed, 0);

      setTimeout(() => {
        setVerdict(data.verdict);
        setRoast(data.roast);
        setAppState("result");
      }, remainingTime);
    } catch {
      setTimeout(() => {
        setVerdict("YES");
        setRoast("Even the AI is too tired to judge you right now. Get back to work.");
        setAppState("result");
      }, 1500);
    }
  };

  const handleShare = () => {
    const text = typeof window !== "undefined" ? encodeURIComponent(`The AI overlord said ${verdict}! "${roast}"\n\nFind out if you should work now: ${window.location.origin}`) : "";
    window.open(`https://twitter.com/intent/tweet?text=${text}`, "_blank");
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center font-sans p-6 text-center">

      {appState === "idle" && (
        <div className="flex flex-col items-center gap-12 max-w-2xl animate-in fade-in zoom-in duration-700">
          <div className="space-y-4 text-center">
            <h1 className="text-5xl md:text-7xl font-display font-bold tracking-tighter text-gradient pb-2">
              Should I Work Now?
            </h1>
            <p className="text-xl text-zinc-400 font-light">
              The zero-budget judge for your questionable work ethic.
            </p>
          </div>

          <button
            onClick={handleAsk}
            className="btn-pulse relative px-12 py-6 rounded-full bg-white text-black font-display font-bold text-2xl tracking-widest uppercase transition-all hover:bg-zinc-200 active:scale-95"
          >
            Ask My Overlord
          </button>
        </div>
      )}

      {appState === "loading" && (
        <div className="flex flex-col items-center gap-8 max-w-xl animate-in fade-in duration-500">
          <div className="w-16 h-16 border-4 border-zinc-800 border-t-white rounded-full animate-spin"></div>
          <p className="text-2xl font-light text-zinc-300 italic min-h-[4rem] px-4 transition-opacity duration-300">
            {SUSPENSE_QUOTES[loadingQuoteIndex]}
          </p>
        </div>
      )}

      {appState === "result" && (
        <div className="flex flex-col items-center gap-8 max-w-3xl animate-in slide-in-from-bottom-8 fade-in duration-700 w-full">
          <div className="w-full relative space-y-4">
            <h3 className="text-xl md:text-2xl font-display font-medium text-zinc-400 uppercase tracking-widest">
              Should I Work Now?
            </h3>
            <h2
              className={`text-8xl md:text-[10rem] font-display font-black tracking-tighter uppercase leading-none drop-shadow-2xl ${verdict === "YES" ? "text-yes" : "text-no"
                }`}
              style={{
                textShadow: verdict === "YES"
                  ? "0 0 80px rgba(0,255,136,0.3), 0 0 30px rgba(0,255,136,0.5)"
                  : "0 0 80px rgba(255,51,102,0.3), 0 0 30px rgba(255,51,102,0.5)"
              }}
            >
              {verdict}
            </h2>
          </div>

          <p className="text-2xl md:text-4xl font-light text-white leading-relaxed max-w-2xl bg-zinc-900/50 p-8 rounded-3xl backdrop-blur-md border border-white/10 shadow-2xl">
            "{roast}"
          </p>

          <div className="flex gap-4 mt-8 flex-col sm:flex-row w-full sm:w-auto">
            <button
              onClick={() => setAppState("idle")}
              className="px-8 py-4 rounded-xl bg-zinc-800 text-white font-medium hover:bg-zinc-700 transition-colors w-full sm:w-auto"
            >
              Ask Again
            </button>
            <button
              onClick={handleShare}
              className="px-8 py-4 rounded-xl bg-white text-black font-bold hover:bg-zinc-200 transition-colors flex items-center justify-center gap-2 w-full sm:w-auto"
            >
              <svg viewBox="0 0 24 24" aria-hidden="true" className="w-5 h-5 fill-current"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 22.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"></path></svg>
              Share Judgment
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
