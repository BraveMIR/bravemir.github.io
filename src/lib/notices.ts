import fs from "node:fs";
import path from "node:path";
import { marked } from "marked";

/*
 * Notices are Markdown files in content/notices/, read at build time.
 * File name (without .md) becomes the URL: content/notices/2027-03-notice.md -> /notice/2027-03-notice/
 * See content/notices/README.md for the format.
 */

export type Attachment = { name: string; href: string };
export type NoticeMeta = { slug: string; title: string; date: string; attachments: Attachment[] };
export type Notice = NoticeMeta & { html: string };

const DIR = path.join(process.cwd(), "content", "notices");

function parse(slug: string, raw: string): Notice {
  const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!m) throw new Error(`content/notices/${slug}.md: missing the --- header block`);
  const [, head, body] = m;

  let title = "";
  let date = "";
  const attachments: Attachment[] = [];
  let inAttachments = false;
  for (const line of head.split(/\r?\n/)) {
    const item = line.match(/^\s*-\s*(.+?)\s*\|\s*(.+?)\s*$/);
    if (inAttachments && item) {
      const file = item[2].replace(/^\/?(notices\/)?/, "");
      attachments.push({ name: item[1], href: `/notices/${file}` });
      continue;
    }
    const kv = line.match(/^(\w+):\s*(.*)$/);
    if (!kv) continue;
    const [, key, value] = kv;
    const v = value.replace(/^["']|["']$/g, "").trim();
    inAttachments = key === "attachments";
    if (key === "title") title = v;
    if (key === "date") date = v;
  }
  if (!title) throw new Error(`content/notices/${slug}.md: title is required`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Error(`content/notices/${slug}.md: date must look like 2027-03-31`);
  for (const a of attachments) {
    const file = path.join(process.cwd(), "public", a.href);
    if (!fs.existsSync(file)) throw new Error(`content/notices/${slug}.md: attachment not found at public${a.href}`);
  }

  const html = marked.parse(body, { async: false, gfm: true, breaks: true }) as string;
  return { slug, title, date, attachments, html };
}

function files(): string[] {
  if (!fs.existsSync(DIR)) return [];
  return fs
    .readdirSync(DIR)
    .filter((f) => f.endsWith(".md") && !f.startsWith("_") && f.toLowerCase() !== "readme.md");
}

export function getNotices(): Notice[] {
  return files()
    .map((f) => {
      const slug = f.replace(/\.md$/, "");
      if (!/^[a-z0-9][a-z0-9-]*$/.test(slug)) {
        throw new Error(`content/notices/${f}: use lowercase letters, numbers and - in the file name`);
      }
      return parse(slug, fs.readFileSync(path.join(DIR, f), "utf8"));
    })
    .sort((a, b) => (a.date === b.date ? b.slug.localeCompare(a.slug) : b.date.localeCompare(a.date)));
}

export function getNotice(slug: string): Notice | undefined {
  return getNotices().find((n) => n.slug === slug);
}

export function formatDate(date: string) {
  return date.replaceAll("-", ".");
}
