import { build } from "vite";
import fs from "node:fs";
import React from "react";
import { renderToString } from "react-dom/server";
import { projects, pages, route, metadata } from "./src/content.js";
await build({
  build: { ssr: "src/App.jsx", outDir: ".render", copyPublicDir: false },
});
const { default: App } = await import("./.render/App.js");
const template = fs.readFileSync("dist/index.html", "utf8");
const paths = [...Object.keys(pages), ...projects.map(route)];
const root =
  (process.env.SITE_URL || "http://localhost:5173").replace(/\/$/, "") + "/";
const escape = (s) =>
  s.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;");
const loc = (p) => root + (p ? p + "/" : "");
for (const path of paths) {
  const { title, description, image } = metadata(path);
  const html = template
    .replace(
      /<title>.*?<\/title>/,
      "<title>" +
        escape(title) +
        '</title><link rel="canonical" href="' +
        loc(path) +
        '"><meta name="description" content="' +
        escape(description) +
        '">' +
        Object.entries({
          type: "website",
          title,
          description,
          url: loc(path),
          image: root + image.src,
          "image:alt": image.alt,
        })
          .map(
            ([k, v]) =>
              '<meta property="og:' + k + '" content="' + escape(v) + '">',
          )
          .join(""),
    )
    .replace("<!--app-->", () =>
      renderToString(React.createElement(App, { path })),
    );
  fs.mkdirSync("dist/" + path, { recursive: true });
  fs.writeFileSync("dist/" + path + "/index.html", html);
}
fs.writeFileSync(
  "dist/sitemap.xml",
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
    paths.map((p) => "<url><loc>" + loc(p) + "</loc></url>").join("") +
    "</urlset>",
);
fs.writeFileSync(
  "dist/robots.txt",
  "User-agent: *\nAllow: /\nSitemap: " + root + "sitemap.xml\n",
);
console.log(paths.length, "pages rendered");
