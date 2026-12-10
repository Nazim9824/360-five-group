import { cpSync, existsSync, lstatSync, mkdirSync, rmSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const source = path.join(projectRoot, "public");
const output = path.join(projectRoot, "dist");
if (!existsSync(path.join(source, "index.html"))) throw new Error("public/index.html is missing.");
const current = lstatSync(output, { throwIfNoEntry: false });
if (current?.isSymbolicLink()) throw new Error("Refusing to build through a dist symlink.");
rmSync(output, { recursive: true, force: true });
mkdirSync(output, { recursive: true });
cpSync(source, output, { recursive: true, force: true });
console.log(`Prepared static site output at ${output}`);
