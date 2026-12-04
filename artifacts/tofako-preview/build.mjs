import { cp, mkdir, rm } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const appDir = dirname(fileURLToPath(import.meta.url));
const source = resolve(appDir, "site");
const destination = resolve(appDir, "dist/public");

await rm(resolve(appDir, "dist"), { recursive: true, force: true });
await mkdir(destination, { recursive: true });
await cp(source, destination, { recursive: true });
process.stdout.write("Copied the original static website into dist/public\n");
