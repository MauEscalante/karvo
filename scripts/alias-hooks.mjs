// Hook de resolución para que Node pueda importar los .ts del proyecto con el alias "@/".
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

export async function resolve(specifier, context, next) {
  if (specifier.startsWith("@/")) {
    const base = path.join(root, specifier.slice(2));
    for (const ext of [".ts", ".tsx", "/index.ts", ""]) {
      if (fs.existsSync(base + ext) && fs.statSync(base + ext).isFile()) {
        return { url: pathToFileURL(base + ext).href, shortCircuit: true };
      }
    }
  }
  return next(specifier, context);
}
