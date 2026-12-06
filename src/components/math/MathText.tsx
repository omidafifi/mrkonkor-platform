"use client";

import React, { useMemo } from "react";
import katex from "katex";

interface MathTextProps {
  text: string;
  className?: string;
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function renderWithMath(raw: string): string {
  // Split by display math $$...$$ and inline math $...$
  const tokens: Array<{ type: "text" | "block" | "inline"; value: string }> = [];
  const regex = /\$\$([\s\S]+?)\$\$|\$([^$\n]+?)\$/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(raw)) !== null) {
    if (match.index > lastIndex) {
      tokens.push({ type: "text", value: raw.slice(lastIndex, match.index) });
    }
    if (match[1] !== undefined) {
      tokens.push({ type: "block", value: match[1] });
    } else if (match[2] !== undefined) {
      tokens.push({ type: "inline", value: match[2] });
    }
    lastIndex = regex.lastIndex;
  }

  if (lastIndex < raw.length) {
    tokens.push({ type: "text", value: raw.slice(lastIndex) });
  }

  return tokens
    .map((tok) => {
      if (tok.type === "block") {
        try {
          const rendered = katex.renderToString(tok.value.trim(), {
            displayMode: true,
            throwOnError: false,
          });
          return `<span class="katex-block">${rendered}</span>`;
        } catch {
          return `<code class="katex-block">${escapeHtml(tok.value)}</code>`;
        }
      }
      if (tok.type === "inline") {
        try {
          const rendered = katex.renderToString(tok.value.trim(), {
            displayMode: false,
            throwOnError: false,
          });
          return `<span class="katex-inline">${rendered}</span>`;
        } catch {
          return `<code class="katex-inline">${escapeHtml(tok.value)}</code>`;
        }
      }
      // Escape HTML, support **bold** and newlines
      return escapeHtml(tok.value)
        .replace(/\*\*(.+?)\*\*/g, "<strong class='font-semibold text-slate-900'>$1</strong>")
        .replace(/\n/g, "<br />");
    })
    .join("");
}

export function MathText({ text, className = "" }: MathTextProps) {
  const html = useMemo(() => renderWithMath(text || ""), [text]);
  return (
    <div
      className={`leading-8 text-slate-800 ${className}`}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
