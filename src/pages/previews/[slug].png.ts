import type { APIRoute } from "astro";
import { getCollection } from "astro:content";
import sharp from "sharp";
import { doodleSvg } from "@lib/doodles";

// /previews/<slug>.png: the image chat apps and social sites show when an
// article link is shared (og:image). Title on the left, the doodle on the right.
export const prerender = true;

const WIDTH = 1200;
const HEIGHT = 630;
const INK = "#1f2937";

export async function getStaticPaths() {
  const articles = await getCollection("articles");
  return articles
    .filter((article) => !article.data.draft && doodleSvg(article.data.doodle))
    .map((article) => ({
      params: { slug: article.slug },
      props: { title: article.data.title, doodle: article.data.doodle },
    }));
}

function escapeXml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// SVG text does not wrap, so break the title into lines that fit the left half.
function wrap(text: string, maxChars: number): string[] {
  const lines: string[] = [];
  let line = "";
  for (const word of text.split(/\s+/)) {
    if (line && line.length + 1 + word.length > maxChars) {
      lines.push(line);
      line = word;
    } else {
      line = line ? `${line} ${word}` : word;
    }
  }
  if (line) lines.push(line);
  return lines;
}

export const GET: APIRoute = async ({ props }) => {
  const doodle = doodleSvg(props.doodle as string) ?? "";
  // Nest the doodle as an inner <svg> sized to the right half; it keeps its own viewBox.
  const art = doodle.replace(
    "<svg ",
    `<svg x="720" y="135" width="420" height="360" color="${INK}" `,
  );
  const lines = wrap(props.title as string, 17).slice(0, 5);
  const lineHeight = 66;
  const top = HEIGHT / 2 - ((lines.length - 1) * lineHeight) / 2 - 20;
  const text = lines
    .map(
      (line, i) =>
        `<text x="70" y="${top + i * lineHeight}" font-size="54" font-weight="700">${escapeXml(line)}</text>`,
    )
    .join("");

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}">
  <rect width="100%" height="100%" fill="#fafaf9"/>
  <g fill="${INK}" font-family="DejaVu Sans, Helvetica, Arial, sans-serif">${text}
    <text x="70" y="${HEIGHT - 60}" font-size="30" fill="#6b7280">keenant.com</text>
  </g>
  ${art}
</svg>`;

  const png = await sharp(new TextEncoder().encode(svg)).png().toBuffer();
  return new Response(new Uint8Array(png), { headers: { "Content-Type": "image/png" } });
};
