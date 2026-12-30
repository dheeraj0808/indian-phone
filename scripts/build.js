import { copyFileSync, readFileSync, rmSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { build } from "esbuild";

const MAX_GZIP_BYTES = 5 * 1024;

rmSync("dist", { recursive: true, force: true });

const options = { entryPoints: ["src/index.js"], bundle: true, target: "es2020" };
await build({ ...options, format: "esm", outfile: "dist/index.mjs" });
await build({ ...options, format: "cjs", outfile: "dist/index.cjs" });
copyFileSync("src/index.d.ts", "dist/index.d.mts");
copyFileSync("src/index.d.ts", "dist/index.d.cts");

const { outputFiles } = await build({ ...options, format: "esm", minify: true, write: false });
const size = gzipSync(outputFiles[0].contents).length;
console.log(`Minified and gzipped: ${size} bytes (limit ${MAX_GZIP_BYTES})`);
if (size > MAX_GZIP_BYTES) process.exit(1);
