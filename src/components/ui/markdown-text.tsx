"use client";

interface MarkdownTextProps {
  content: string;
  className?: string;
}

function renderLine(line: string, index: number): React.ReactNode {
  const trimmed = line.trim();

  // Bullet list items
  if (trimmed.startsWith("•") || trimmed.startsWith("- ")) {
    const text = trimmed.replace(/^[•-]\s*/, "");
    return (
      <li key={index} className="flex gap-2">
        <span className="text-violet-400 mt-0.5 shrink-0">•</span>
        <span>{renderInline(text)}</span>
      </li>
    );
  }

  // Empty line
  if (!trimmed) {
    return <div key={index} className="h-2" />;
  }

  return <p key={index}>{renderInline(trimmed)}</p>;
}

function renderInline(text: string): React.ReactNode {
  // Replace [text](url) with <a> tags
  const parts: React.ReactNode[] = [];
  let lastIndex = 0;
  const linkRegex = /\[([^\]]+)\]\(([^)]+)\)/g;
  let match: RegExpExecArray | null;

  while ((match = linkRegex.exec(text)) !== null) {
    // Push text before the link
    if (match.index > lastIndex) {
      parts.push(renderBold(text.slice(lastIndex, match.index)));
    }
    parts.push(
      <a
        key={match.index}
        href={match[2]}
        target="_blank"
        rel="noopener noreferrer"
        className="text-violet-400 underline hover:text-violet-300 decoration-violet-500/30"
      >
        {renderBold(match[1])}
      </a>
    );
    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < text.length) {
    parts.push(renderBold(text.slice(lastIndex)));
  }

  return parts.length > 0 ? <>{parts}</> : renderBold(text);
}

function renderBold(text: string): React.ReactNode {
  const parts: React.ReactNode[] = [];
  let lastIndex = 0;
  const boldRegex = /\*\*([^*]+)\*\*/g;
  let match: RegExpExecArray | null;

  while ((match = boldRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index));
    }
    parts.push(
      <strong key={match.index} className="font-semibold text-white">
        {match[1]}
      </strong>
    );
    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }

  return parts.length > 0 ? <>{parts}</> : text;
}

export function MarkdownText({ content, className = "" }: MarkdownTextProps) {
  const lines = content.split("\n");
  const hasList = lines.some((l) => l.trim().startsWith("•") || l.trim().startsWith("- "));

  if (hasList) {
    return (
      <div className={className}>
        {lines.map((line, i) => renderLine(line, i))}
      </div>
    );
  }

  return (
    <div className={className}>
      {lines.map((line, i) => (
        <p key={i}>
          {renderInline(line)}
          {i < lines.length - 1 && <br />}
        </p>
      ))}
    </div>
  );
}
