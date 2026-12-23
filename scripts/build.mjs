import { access, stat } from "node:fs/promises";
import { constants } from "node:fs";

const indexPath = new URL("../public/index.html", import.meta.url);

await access(indexPath, constants.R_OK);
const info = await stat(indexPath);

if (!info.isFile() || info.size < 1) {
  throw new Error("public/index.html is missing or empty");
}

console.log(`Heart2Home static site ready (${info.size} bytes)`);
