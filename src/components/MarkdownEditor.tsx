import { useRef } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

export type MarkdownMode = "edit" | "preview";

interface MarkdownEditorProps {
  mode: MarkdownMode;
  value: string;
  onChange(value: string): void;
}

export function MarkdownEditor({ mode, value, onChange }: MarkdownEditorProps) {
  const highlightRef = useRef<HTMLPreElement>(null);

  if (mode === "preview") {
    return (
      <div className="markdown-preview" aria-label="Markdown 预览">
        {value.trim() ? <ReactMarkdown remarkPlugins={[remarkGfm]}>{value}</ReactMarkdown> : <p className="markdown-empty">暂无可预览内容</p>}
      </div>
    );
  }

  return (
    <div className="markdown-editor">
      <pre className="markdown-highlight" aria-hidden="true" ref={highlightRef}>
        <code>{renderHighlightedMarkdown(value)}</code>
      </pre>
      <textarea
        className="content-input markdown-textarea"
        placeholder="开始记录想法、任务或会议纪要。支持 Markdown，例如 # 标题、- 列表、**加粗**、`代码`..."
        aria-label="笔记内容"
        value={value}
        spellCheck="false"
        onScroll={(event) => {
          if (!highlightRef.current) {
            return;
          }

          highlightRef.current.scrollTop = event.currentTarget.scrollTop;
          highlightRef.current.scrollLeft = event.currentTarget.scrollLeft;
        }}
        onChange={(event) => onChange(event.target.value)}
      />
    </div>
  );
}

function renderHighlightedMarkdown(value: string) {
  const visibleValue = value || " ";
  const lines = visibleValue.split("\n");

  return lines.map((line, index) => (
    <span className="md-line" key={`${index}-${line}`}>
      {renderLine(line)}
      {index < lines.length - 1 ? "\n" : null}
    </span>
  ));
}

function renderLine(line: string) {
  const blockMatch = line.match(/^(\s*)((#{1,6})\s|([-*+])\s|(\d+\.)\s|(>\s)|(```.*)$)/);
  if (!blockMatch) {
    return renderInline(line);
  }

  const prefixLength = blockMatch[1].length;
  const syntax = blockMatch[2] ?? "";
  return (
    <>
      {line.slice(0, prefixLength)}
      <span className="md-syntax">{syntax}</span>
      {renderInline(line.slice(prefixLength + syntax.length))}
    </>
  );
}

function renderInline(text: string) {
  const parts = text.split(/(`[^`]*`|\*\*[^*]+\*\*|\*[^*]+\*|\[[^\]]+\]\([^)]+\))/g);

  return parts.map((part, index) => {
    if (!part) {
      return null;
    }

    if (/^`[^`]*`$/.test(part)) {
      return (
        <span className="md-inline-code" key={`${index}-${part}`}>
          {part}
        </span>
      );
    }

    if (/^\*\*[^*]+\*\*$/.test(part) || /^\*[^*]+\*$/.test(part)) {
      return (
        <span className="md-emphasis" key={`${index}-${part}`}>
          {part}
        </span>
      );
    }

    if (/^\[[^\]]+\]\([^)]+\)$/.test(part)) {
      return (
        <span className="md-link" key={`${index}-${part}`}>
          {part}
        </span>
      );
    }

    return part;
  });
}
