"use client";

import { useEffect, useState } from "react";

export default function Home() {
  const [temperature, setTemperature] = useState(0);
  const [humidity, setHumidity] = useState(0);
  const [isOnline, setIsOnline] = useState(false);
  const [relay1State, setRelay1State] = useState<"ON" | "OFF">("OFF");
  const [relay2State, setRelay2State] = useState<"ON" | "OFF">("OFF");

  async function sendRelayCommand(relay: number, state: "ON" | "OFF") {
    try {
      const response = await fetch("/api/relay", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ relay, state }),
      });
      const data = await response.json();
      console.log(data);
      
      if (relay === 1) setRelay1State(state);
      if (relay === 2) setRelay2State(state);
    } catch (error) {
      console.error("Failed to send command:", error);
    }
  }

  useEffect(() => {
    const events = new EventSource("/api/live");

    events.onmessage = (event) => {
      const data = JSON.parse(event.data);
      setTemperature(data.temperature);
      setHumidity(data.humidity);
      setIsOnline(data.online ?? true); 
    };

    events.onerror = () => {
      setIsOnline(false);
    };

    return () => events.close();
  }, []);

  return (
    <main className="min-h-screen bg-zinc-950 text-zinc-50 p-6 md:p-12 font-sans antialiased">
      <div className="mx-auto max-w-7xl space-y-10">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-zinc-900 pb-6">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight">IoT Device Dashboard</h1>
            <p className="mt-1 text-sm text-zinc-500">Live environmental monitoring and node control</p>
          </div>
          <div className="flex items-center gap-2 self-start sm:self-center bg-zinc-900 px-3 py-1.5 rounded-full border border-zinc-800">
            <span className={`h-2.5 w-2.5 rounded-full ${isOnline ? "bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]" : "bg-rose-500"}`} />
            <span className="text-xs font-medium text-zinc-400 uppercase tracking-wider">{isOnline ? "Connected" : "Offline"}</span>
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-zinc-900 bg-zinc-900/50 p-6 backdrop-blur-sm transition-all hover:border-zinc-800">
            <p className="text-sm font-medium uppercase tracking-wider text-zinc-500">Temperature</p>
            <div className="mt-4 flex items-baseline gap-1">
              <span className="text-5xl font-light tracking-tight text-zinc-100">{temperature.toFixed(1)}</span>
              <span className="text-xl font-medium text-zinc-500">°C</span>
            </div>
          </div>

          <div className="rounded-xl border border-zinc-900 bg-zinc-900/50 p-6 backdrop-blur-sm transition-all hover:border-zinc-800">
            <p className="text-sm font-medium uppercase tracking-wider text-zinc-500">Humidity</p>
            <div className="mt-4 flex items-baseline gap-1">
              <span className="text-5xl font-light tracking-tight text-zinc-100">{humidity.toFixed(1)}</span>
              <span className="text-xl font-medium text-zinc-500">%</span>
            </div>
          </div>

          <div className="rounded-xl border border-zinc-900 bg-zinc-900/50 p-6 backdrop-blur-sm transition-all hover:border-zinc-800 flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium uppercase tracking-wider text-zinc-500">Relay Switch 1</p>
              <span className={`text-xs font-semibold px-2 py-0.5 rounded uppercase ${relay1State === "ON" ? "bg-emerald-500/10 text-emerald-400" : "bg-zinc-800 text-zinc-400"}`}>{relay1State}</span>
            </div>
            <div className="mt-6 flex gap-2">
              <button
                disabled={!isOnline}
                onClick={() => sendRelayCommand(1, "ON")}
                className={`flex-1 rounded-lg py-2 text-xs font-medium transition-colors ${relay1State === "ON" ? "bg-emerald-600 text-white" : "bg-zinc-800 text-zinc-300 hover:bg-zinc-700 disabled:opacity-50"}`}
              >
                ON
              </button>
              <button
                disabled={!isOnline}
                onClick={() => sendRelayCommand(1, "OFF")}
                className={`flex-1 rounded-lg py-2 text-xs font-medium transition-colors ${relay1State === "OFF" ? "bg-rose-600 text-white" : "bg-zinc-800 text-zinc-300 hover:bg-zinc-700 disabled:opacity-50"}`}
              >
                OFF
              </button>
            </div>
          </div>

          <div className="rounded-xl border border-zinc-900 bg-zinc-900/50 p-6 backdrop-blur-sm transition-all hover:border-zinc-800 flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium uppercase tracking-wider text-zinc-500">Relay Switch 2</p>
              <span className={`text-xs font-semibold px-2 py-0.5 rounded uppercase ${relay2State === "ON" ? "bg-emerald-500/10 text-emerald-400" : "bg-zinc-800 text-zinc-400"}`}>{relay2State}</span>
            </div>
            <div className="mt-6 flex gap-2">
              <button
                disabled={!isOnline}
                onClick={() => sendRelayCommand(2, "ON")}
                className={`flex-1 rounded-lg py-2 text-xs font-medium transition-colors ${relay2State === "ON" ? "bg-emerald-600 text-white" : "bg-zinc-800 text-zinc-300 hover:bg-zinc-700 disabled:opacity-50"}`}
              >
                ON
              </button>
              <button
                disabled={!isOnline}
                onClick={() => sendRelayCommand(2, "OFF")}
                className={`flex-1 rounded-lg py-2 text-xs font-medium transition-colors ${relay2State === "OFF" ? "bg-rose-600 text-white" : "bg-zinc-800 text-zinc-300 hover:bg-zinc-700 disabled:opacity-50"}`}
              >
                OFF
              </button>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
