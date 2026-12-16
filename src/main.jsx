import React from "react";
import { hydrateRoot, createRoot } from "react-dom/client";
import App from "./App";
import { metadata } from "./content";
import "./style.css";
const path = location.pathname
  .slice(import.meta.env.BASE_URL.length)
  .replace(/(index\.html)?\/?$/, "")
  .replace(/\/$/, "");
const node = document.querySelector("#root");
const app = <App path={path} />;
document.title = metadata(path).title;
if (node.firstElementChild) hydrateRoot(node, app);
else createRoot(node).render(app);
