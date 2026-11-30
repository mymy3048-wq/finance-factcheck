import fs from "node:fs";
import path from "node:path";

export interface NoteMeta {
  title: string;
  slug: string;
  date: string;
  category: string;
  readTime: string;
  summary: string;
  youtubeId?: string;
  youtubeTitle?: string;
}

export interface NoteBlock {
  type: "h2" | "h3" | "p" | "ul" | "blockquote" | "table";
  text?: string;
  items?: string[];
  headers?: string[];
  rows?: string[][];
}

export interface NoteDetail extends NoteMeta {
  blocks: NoteBlock[];
}

export const YOUTUBE_CHANNEL_URL = "https://www.youtube.com/@finance_data_lab";
export const YOUTUBE_CHANNEL_NAME = "금융 팩트체크 (@finance_data_lab)";

const NOTES_DIR = path.join(process.cwd(), "content", "notes");

function parseFrontmatter(raw: string): { meta: Record<string, string>; body: string } {
  const normalized = raw.replace(/\r\n/g, "\n");
  const match = normalized.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!match) {
    return { meta: {}, body: normalized };
  }
  const meta: Record<string, string> = {};
  for (const line of match[1].split("\n")) {
    const idx = line.indexOf(":");
    if (idx === -1) continue;
    const key = line.slice(0, idx).trim();
    const val = line
      .slice(idx + 1)
      .trim()
      .replace(/^["']|["']$/g, "");
    meta[key] = val;
  }
  return { meta, body: match[2].trim() };
}

function parseTable(lines: string[]): NoteBlock | null {
  if (lines.length < 3) return null;
  const splitRow = (line: string) =>
    line
      .trim()
      .replace(/^\|/, "")
      .replace(/\|$/, "")
      .split("|")
      .map((cell) => cell.trim());

  const headers = splitRow(lines[0]);
  // lines[1] is separator | --- | --- |
  const rows = lines.slice(2).map(splitRow);
  return { type: "table", headers, rows };
}

function parseBodyBlocks(body: string): NoteBlock[] {
  const blocks: NoteBlock[] = [];
  const sections = body.split(/\n{2,}/);

  for (const sec of sections) {
    const trimmed = sec.trim();
    if (!trimmed) continue;

    if (trimmed.startsWith("## ")) {
      blocks.push({ type: "h2", text: trimmed.replace(/^##\s+/, "") });
      continue;
    }

    if (trimmed.startsWith("### ")) {
      blocks.push({ type: "h3", text: trimmed.replace(/^###\s+/, "") });
      continue;
    }

    const lines = trimmed.split("\n");

    if (lines.length >= 3 && lines[0].trim().startsWith("|") && lines[1].includes("---")) {
      const tableBlock = parseTable(lines);
      if (tableBlock) {
        blocks.push(tableBlock);
        continue;
      }
    }

    if (lines.every((l) => l.trim().startsWith("> "))) {
      blocks.push({
        type: "blockquote",
        text: lines.map((l) => l.trim().replace(/^>\s+/, "")).join(" "),
      });
      continue;
    }

    if (lines.every((l) => l.trim().startsWith("- "))) {
      blocks.push({
        type: "ul",
        items: lines.map((l) => l.trim().replace(/^-\s+/, "")),
      });
      continue;
    }

    blocks.push({ type: "p", text: trimmed });
  }

  return blocks;
}

export function getAllNotes(): NoteMeta[] {
  if (!fs.existsSync(NOTES_DIR)) return [];
  const files = fs.readdirSync(NOTES_DIR).filter((f) => f.endsWith(".md"));

  const notes: NoteMeta[] = files.map((file) => {
    const raw = fs.readFileSync(path.join(NOTES_DIR, file), "utf-8");
    const { meta } = parseFrontmatter(raw);
    const fallbackSlug = file.replace(/\.md$/, "");
    return {
      title: meta.title || fallbackSlug,
      slug: meta.slug || fallbackSlug,
      date: meta.date || "2026-11-01",
      category: meta.category || "데이터 리포트",
      readTime: meta.readTime || "5분",
      summary: meta.summary || "",
      youtubeId: meta.youtubeId || undefined,
      youtubeTitle: meta.youtubeTitle || undefined,
    };
  });

  return notes.sort((a, b) => (a.date < b.date ? 1 : -1));
}

export function getNoteBySlug(slug: string): NoteDetail | null {
  if (!fs.existsSync(NOTES_DIR)) return null;
  const files = fs.readdirSync(NOTES_DIR).filter((f) => f.endsWith(".md"));

  for (const file of files) {
    const raw = fs.readFileSync(path.join(NOTES_DIR, file), "utf-8");
    const { meta, body } = parseFrontmatter(raw);
    const fileSlug = meta.slug || file.replace(/\.md$/, "");
    if (fileSlug === slug) {
      return {
        title: meta.title || fileSlug,
        slug: fileSlug,
        date: meta.date || "2026-11-01",
        category: meta.category || "데이터 리포트",
        readTime: meta.readTime || "5분",
        summary: meta.summary || "",
        youtubeId: meta.youtubeId || undefined,
        youtubeTitle: meta.youtubeTitle || undefined,
        blocks: parseBodyBlocks(body),
      };
    }
  }

  return null;
}
