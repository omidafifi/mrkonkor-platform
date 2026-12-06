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
import { Users, Check } from "lucide-react";

export function TarazTrendChart({
  data,
}: {
  data: Array<{ label: string; taraz: number; percent: number }>;
}) {
  if (data.length === 0) {
    return (
      <div className="flex h-56 items-center justify-center rounded-xl bg-paper-50 text-xs text-ink-600">
        هنوز آزمونی ثبت نشده است.
      </div>
    );
  }

  return (
    <div className="h-60 w-full" dir="ltr">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 14, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="tarazTeal" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#0F5C52" stopOpacity={0.22} />
              <stop offset="95%" stopColor="#0F5C52" stopOpacity={0.01} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#E5E3DC" />
          <XAxis dataKey="label" tick={{ fontSize: 11, fill: "#525B6B" }} />
          <YAxis domain={[3500, 9000]} tick={{ fontSize: 11, fill: "#525B6B" }} />
          <Tooltip
            contentStyle={{
              borderRadius: "10px",
              border: "1px solid #E5E3DC",
              fontSize: "12px",
              direction: "rtl",
            }}
          />
          <Area
            type="monotone"
            dataKey="taraz"
            name="تراز"
            stroke="#0F5C52"
            strokeWidth={2.5}
            fill="url(#tarazTeal)"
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
        setMsg(`عضویت در کلاس «${data.classroom.title}» ثبت شد.`);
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
      className="rounded-2xl border border-paper-200 bg-white p-5"
    >
      <div className="flex items-center gap-2 text-sm font-extrabold text-ink-950">
        <Users className="h-4 w-4 text-brand-600" />
        عضویت در کلاس دبیر یا مشاور
      </div>
      <p className="mt-1 text-xs text-ink-600">
        کد دعوت کلاس را وارد کنید (کد نمونه:{" "}
        <code className="rounded bg-paper-100 px-1.5 py-0.5 font-mono font-bold text-ink-950">
          SHARIF-1405
        </code>
        )
      </p>
      <div className="mt-3.5 flex gap-2">
        <input
          type="text"
          dir="ltr"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="SHARIF-1405"
          className="flex-1 rounded-xl border border-paper-300 bg-paper-50 px-3 py-2 text-left font-mono text-xs uppercase outline-none focus:border-brand-600 focus:bg-white"
        />
        <button
          type="submit"
          disabled={loading}
          className="rounded-xl bg-brand-600 px-4 py-2 text-xs font-bold text-white hover:bg-brand-700 disabled:opacity-50"
        >
          {loading ? "..." : "عضویت"}
        </button>
      </div>
      {msg && (
        <div className="mt-2.5 flex items-center gap-1.5 text-xs font-semibold text-brand-700">
          <Check className="h-3.5 w-3.5" />
          {msg}
        </div>
      )}
    </form>
  );
}
