import fs from "node:fs";
import assert from "node:assert/strict";
import { projects, route, pages, introduction } from "./src/content.js";
const base = process.env.BASE_PATH || "/";
const paths = [...Object.keys(pages), ...projects.map(route)];
assert.equal(paths.length, new Set(paths).size);
for (const path of paths) {
  const html = fs.readFileSync("dist/" + path + "/index.html", "utf8");
  assert(/<h1\b[^>]*>[\s\S]+?<\/h1>/.test(html) && html.includes("og:title"), path);
  for (const [, link] of html.matchAll(/(?:href|src)="(\/[^"]*)"/g)) {
    assert(link.startsWith(base), link);
    assert(
      fs.existsSync(
        "dist/" +
          link.slice(base.length) +
          (link.endsWith("/") ? "index.html" : ""),
      ),
      link,
    );
  }
}
for (const p of [...projects, { ...introduction, gallery: [], drawings: [] }])
  for (const img of [
    p.cover,
    ...p.gallery,
    ...p.drawings,
    p.before,
    p.after,
  ].filter(Boolean)) {
    assert(img.alt && fs.existsSync("dist/" + img.src), img.src);
    if (img.small) assert(fs.existsSync("dist/" + img.small), img.small);
  }
console.log(
  "Verified static links and project images for " +
    paths.length +
    " routes at " +
    base,
);

