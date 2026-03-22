"use client";
import { useState } from "react";
function renderMarkdown(text: string) {
  return text.split("\n").map((line, i) => {
    const trimmed = line.trim();
    if (trimmed.startsWith("## ")) return <h2 key={i} className="text-xl font-bold text-white mt-7 mb-3">{trimmed.replace("## ","")}</h2>;
    if (trimmed.startsWith("### ")) return <h3 key={i} className="text-base font-bold text-amber-300 mt-4 mb-2">{trimmed.replace("### ","")}</h3>;
    if (trimmed.startsWith("- ")) return <li key={i} className="text-slate-300 text-sm ml-4 mb-1 list-disc">{trimmed.replace("- ","")}</li>;
    if (/^\d+\.\s/.test(trimmed)) return <li key={i} className="text-slate-300 text-sm ml-4 mb-1">{trimmed.replace(/^\d+\.\s/,"")}</li>;
    if (trimmed === "") return <div key={i} className="h-2" />;
    return <p key={i} className="text-slate-300 text-sm leading-relaxed mb-1">{trimmed}</p>;
  });
}
const TOOLS = ["Prometheus/Grafana", "PagerDuty", "Datadog", "CloudWatch"];
export default function Home() {
  const [services, setServices] = useState("");
  const [metrics, setMetrics] = useState("");
  const [tool, setTool] = useState(TOOLS[0]);
  const [channel, setChannel] = useState("");
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const generate = async () => {
    if (!services.trim()) { setError("Services are required."); return; }
    setLoading(true); setError(""); setResult(""); setDone(false);
    try {
      const res = await fetch("/api/generate", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ services, metrics, tool, channel }) });
      const data = await res.json();
      if (!res.ok) { setError(data.error || "Generation failed."); return; }
      setResult(data.result); setDone(true);
    } catch { setError("Failed to connect."); } finally { setLoading(false); }
  };
  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-cyan-950">
      <header className="border-b border-white/10 sticky top-0 z-10 bg-slate-950/80 backdrop-blur"><div className="max-w-4xl mx-auto px-6 py-5 flex items-center gap-3"><span className="text-3xl">📡</span><div><h1 className="text-xl font-bold text-white">Monitor & Alert Config Generator</h1><p className="text-xs text-slate-400">Prometheus · Grafana · PagerDuty · DeepSeek</p></div></div></header>
      <div className="max-w-4xl mx-auto px-6 py-10 space-y-6">
        <div className="text-center"><h2 className="text-3xl font-extrabold text-white">Generate Monitoring & Alert Configs 📡</h2><p className="text-slate-400 text-sm max-w-md mx-auto mt-1">Describe services and metrics → get Prometheus/Grafana/PagerDuty configurations.</p></div>
        <div className="bg-white/5 border border-white/10 rounded-2xl p-6 space-y-5">
          <div><label className="text-white font-semibold text-sm block mb-2">🛠️ Services to Monitor *</label><textarea value={services} onChange={(e) => setServices(e.target.value)} rows={4} placeholder={"api-gateway: Node.js REST API, handles 10k req/min\nuser-service: Go microservice, PostgreSQL + Redis\npayment-service: Python, connects to Stripe API\nbackground-worker: Node.js, processes async jobs"} className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white text-sm placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-400 resize-none" /></div>
          <div><label className="text-white font-semibold text-sm block mb-2">📊 Key Metrics & Thresholds</label><textarea value={metrics} onChange={(e) => setMetrics(e.target.value)} rows={3} placeholder={"CPU usage > 80% for 5 min\nMemory > 85% for 5 min\nError rate > 1% for 2 min\np99 latency > 500ms\nQueue depth > 1000 for 10 min"} className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white text-sm placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-400 resize-none" /></div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="text-white font-semibold text-sm block mb-2">🔧 Monitoring Tool</label><select value={tool} onChange={(e) => setTool(e.target.value)} className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:ring-2 focus:ring-amber-400">{TOOLS.map(t => <option key={t} value={t} className="bg-slate-900">{t}</option>)}</select></div>
            <div><label className="text-white font-semibold text-sm block mb-2">📢 Notification Channel</label><input value={channel} onChange={(e) => setChannel(e.target.value)} placeholder="e.g. PagerDuty service, Slack #alerts" className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white text-sm placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-400" /></div>
          </div>
          {error && <div className="bg-red-900/30 border border-red-500/30 rounded-xl px-4 py-3 text-red-300 text-sm">{error}</div>}
          <button onClick={generate} disabled={loading} className="w-full bg-gradient-to-r from-cyan-500 to-teal-500 hover:from-cyan-600 hover:to-teal-600 disabled:from-slate-600 disabled:to-slate-600 text-white font-bold py-3 rounded-xl transition-all">{loading ? "Generating..." : "Generate Monitor Config 📡"}</button>
        </div>
        {done && result && <div className="bg-white/5 border border-white/10 rounded-2xl p-6 space-y-4"><div className="flex items-center justify-between"><h3 className="text-white font-bold text-lg">📄 Monitoring Configuration</h3><button onClick={() => navigator.clipboard.writeText(result)} className="bg-amber-500 hover:bg-amber-600 text-slate-900 font-bold px-4 py-2 rounded-lg text-sm transition-all">Copy 📋</button></div><div className="space-y-1">{renderMarkdown(result)}</div></div>}
      </div>
    </main>
  );
}
