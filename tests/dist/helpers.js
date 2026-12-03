import { readFileSync } from "node:fs";

export const page = (path) => readFileSync(`dist${path}index.html`, "utf8");
export const count = (html, re) => (html.match(new RegExp(re, "g")) || []).length;
