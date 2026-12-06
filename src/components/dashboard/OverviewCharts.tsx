"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { Users, CheckCircle2 } from "lucide-react";

export function TarazTrendChart({
  data,
}: {
  data: Array<{ label: string; taraz: number; percent: number }>;
}) {
  if (data.length === 0) {
    return (
      <div className="flex h-56 items-center justify-center rounded-2xl bg-slate-50 text-xs text-slate-500">
        هنوز آزمونی ثبت نشده است. اولین آزمون خود را شروع کنید!
      </div>
    );
  }

  return (
    <div className="h-60 w-full" dir="ltr">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 16, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="tarazGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#2b7fff" stopOpacity={0.35} />
              <stop offset="95%" stopColor="#2b7fff" stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
          <XAxis dataKey="label" tick={{ fontSize: 11, fill: "#64748b" }} />
          <YAxis domain={[3500, 9000]} tick={{ fontSize: 11, fill: "#64748b" }} />
          <Tooltip
            contentStyle={{
              borderRadius: "12px",
              border: "1px solid #e2e8f0",
              fontSize: "12px",
              direction: "rtl",
            }}
          />
          <Area
            type="monotone"
            dataKey="taraz"
            name="تراز"
            stroke="#2b7fff"
            strokeWidth={3}
            fill="url(#tarazGrad)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export function JoinClassroomCard() {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleJoin(e: React.FormEvent) {
    e.preventDefault();
    if (!code.trim()) return;
    setLoading(true);
    setMsg("");
    try {
      const res = await fetch("/api/classrooms", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: code.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMsg(data.error || "کد کلاس معتبر نیست");
      } else {
        setMsg(`با موفقیت به کلاس «${data.classroom.title}» پیوستید!`);
        setCode("");
        router.refresh();
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <form
      onSubmit={handleJoin}
      className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm"
    >
      <div className="flex items-center gap-2 text-sm font-extrabold text-slate-900">
        <Users className="h-4 w-4 text-indigo-600" />
        عضویت در کلاس دبیر یا مشاور
      </div>
      <p className="mt-1 text-xs text-slate-500">
        کد کلاس را وارد کنید (کد کلاس دمو: <code className="font-mono font-bold text-indigo-700">SHARIF-1405</code>)
      </p>
      <div className="mt-3 flex gap-2">
        <input
          type="text"
          dir="ltr"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="SHARIF-1405"
          className="flex-1 rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-left font-mono text-xs uppercase outline-none focus:border-brand-500 focus:bg-white"
        />
        <button
          type="submit"
          disabled={loading}
          className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-700 disabled:opacity-50"
        >
          {loading ? "..." : "عضویت"}
        </button>
      </div>
      {msg && (
        <div className="mt-2.5 flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
          <CheckCircle2 className="h-4 w-4" />
          {msg}
        </div>
      )}
    </form>
  );
}
