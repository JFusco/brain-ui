import { compile } from "tailwindcss";
import { readFile, mkdir, writeFile, copyFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";
const root = fileURLToPath(new URL("../", import.meta.url));
export async function render(input) {
  const compiler = await compile(input, {
    base: resolve(root, "examples"),
    async loadStylesheet(id, base) {
      const path = id.startsWith("tailwindcss")
        ? fileURLToPath(
            import.meta.resolve(
              id === "tailwindcss" ? "tailwindcss/index.css" : id,
            ),
          )
        : resolve(base, id);
      return {
        path,
        base: dirname(path),
        content: await readFile(path, "utf8"),
      };
    },
  });
  return compiler.build([]);
}
if (import.meta.main) {
  await mkdir("dist", { recursive: true });
  await writeFile(
    "dist/style.css",
    await render(await readFile("examples/style.css", "utf8")),
  );
  await copyFile("examples/index.html", "dist/index.html");
}
