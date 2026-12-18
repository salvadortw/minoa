import type { JSONContent } from "@tiptap/core";

export function contentToText(
  content: JSONContent | null | undefined,
): string {
  if (!content) return "";

  const parts: string[] = [];

  const visit = (node: JSONContent) => {
    if (typeof node.text === "string") {
      parts.push(node.text);
    }
    node.content?.forEach(visit);
  };

  visit(content);

  return parts.join(" ").replace(/\s+/g, " ").trim();
}

export function countWords(text: string): number {
  const normalized = text.trim();

  return normalized ? normalized.split(/\s+/).length : 0;
}
