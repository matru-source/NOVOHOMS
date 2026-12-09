import React from "react";

function renderInline(text: string): React.ReactNode[] {
  const parts: React.ReactNode[] = [];
  const regex = /(\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index));
    }
    const token = match[0];
    if (token.startsWith("**") && token.endsWith("**")) {
      parts.push(<strong key={match.index}>{token.slice(2, -2)}</strong>);
    } else if (token.startsWith("[")) {
      const m = token.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
      if (m) {
        const href = /^(https?:\/\/|\/)/i.test(m[2]) ? m[2] : "#";
        parts.push(
          <a
            key={match.index}
            href={href}
            target={href.startsWith("http") ? "_blank" : undefined}
            rel={href.startsWith("http") ? "noreferrer" : undefined}
            style={{ textDecoration: "underline", color: "var(--gold)" }}
          >
            {m[1]}
          </a>
        );
      }
    }
    lastIndex = regex.lastIndex;
  }

  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }
  return parts;
}

export function FormattedContent({ content }: { content: string }) {
  if (!content || !content.trim()) return null;

  const lines = content.replace(/\r\n/g, "\n").split("\n");
  const blocks: React.ReactNode[] = [];
  let listItems: string[] = [];

  const flushList = (keyPrefix: number) => {
    if (listItems.length > 0) {
      blocks.push(
        <ul key={`ul-${keyPrefix}`} className="formatted-list">
          {listItems.map((item, idx) => (
            <li key={idx}>{renderInline(item)}</li>
          ))}
        </ul>
      );
      listItems = [];
    }
  };

  lines.forEach((rawLine, idx) => {
    const line = rawLine.trim();
    if (!line) {
      flushList(idx);
      return;
    }

    const imgMatch = line.match(/^!\[([^\]]*)\]\(([^)]+)\)$/);
    if (imgMatch && /^(https?:\/\/|\/)/i.test(imgMatch[2])) {
      flushList(idx);
      blocks.push(
        <figure key={`img-${idx}`} className="formatted-figure">
          <img src={imgMatch[2]} alt={imgMatch[1] || "Property visual"} loading="lazy" />
          {imgMatch[1] && <figcaption>{imgMatch[1]}</figcaption>}
        </figure>
      );
      return;
    }

    if (line.startsWith("### ")) {
      flushList(idx);
      blocks.push(<h4 key={`h4-${idx}`}>{renderInline(line.slice(4))}</h4>);
      return;
    }

    if (line.startsWith("## ")) {
      flushList(idx);
      blocks.push(<h3 key={`h3-${idx}`}>{renderInline(line.slice(3))}</h3>);
      return;
    }

    if (line.startsWith("# ")) {
      flushList(idx);
      blocks.push(<h3 key={`h2-${idx}`}>{renderInline(line.slice(2))}</h3>);
      return;
    }

    if (line.startsWith("- ") || line.startsWith("* ")) {
      listItems.push(line.slice(2).trim());
      return;
    }

    flushList(idx);
    blocks.push(<p key={`p-${idx}`}>{renderInline(line)}</p>);
  });

  flushList(lines.length);
  return <div className="formatted-content">{blocks}</div>;
}
