import assert from "node:assert/strict";

// Only selectors outside a style rule can define independent components.
// Skip functional pseudo-class arguments before splitting selector lists.
function standalone(css, add) {
  const nested = [false];
  let header = "";
  let depth = 0;
  for (const char of css.replace(
    /"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'/g,
    '""',
  )) {
    if (char === "(" || char === "[") depth++;
    if (char === ")" || char === "]") depth--;
    if (depth) continue;
    if (char === "{") {
      const rule = header.trim();
      const style = !rule.startsWith("@");
      if (!nested.at(-1) && style) {
        for (const part of rule.split(",")) {
          const name = part.trim().match(/^\.bui-[\w-]+/)?.[0];
          if (name) add(name);
        }
      }
      nested.push(nested.at(-1) || style);
    } else if (char === "}") nested.pop();
    header = "{};".includes(char) ? "" : header + char;
  }
}

// Compare the library's namespaced definitions. Reviewers classify visual
// changes and state semantics, which cannot be inferred from a name alone.
export function definitions(files) {
  const names = new Set();
  for (const [path, bytes] of Object.entries(files)) {
    if (!path.startsWith("src/")) continue;
    const css = bytes.toString().replace(/\/\*[\s\S]*?\*\//g, "");
    // Keep contextual-only names too, without letting a descendant rule
    // mask the removal of a standalone class from a specific export.
    for (const name of css.match(/\.bui-[\w-]+/g) ?? []) names.add(name);
    standalone(css, (cls) => names.add(path + ":" + cls));
    const pattern = /@utility\s+(bui-[\w-]+)|(--[\w-]+)\s*:/g;
    for (const [, utility, token] of css.matchAll(pattern))
      names.add(path + ":" + (token ?? "utility:" + utility));
  }
  return names;
}

export function classify(before, after) {
  const previous = before.pin.version;
  const version = after.pin.version;
  const changed = Object.keys(after.files).some(
    (name) =>
      !["package.json", "CHANGELOG.md"].includes(name) &&
      !after.files[name].equals(before.files[name]),
  );
  if (!changed) {
    assert.equal(version, previous, "No distribution change to release");
    assert.deepEqual(after.files, before.files, "Unexpected package change");
    return null;
  }
  const [ma, mi, pa] = previous.split(".").map(Number);
  const bumps = [
    [ma, mi, pa + 1],
    [ma, mi + 1, 0],
    [ma + 1, 0, 0],
  ];
  const bump = bumps.findIndex((parts) => parts.join(".") === version);
  assert.ok(bump >= 0, "Expected the next patch, minor or major version");
  const original = definitions(before.files);
  const current = definitions(after.files);
  if (original.difference(current).size)
    assert.equal(bump, 2, "Removed CSS names require a major release");
  if (current.difference(original).size)
    assert.ok(bump >= 1, "New CSS names require at least a minor release");
  const changelog = after.files["CHANGELOG.md"]
    .toString()
    .replace(/<!--[\s\S]*?(?:-->|$)/g, "");
  const notes = changelog.split(/^## /m)[1];
  const [heading, ...body] = (notes ?? "").split(/\r?\n/);
  assert.ok(
    heading === version && body.join("").trim(),
    "Describe the new version first in CHANGELOG.md",
  );
  return version;
}
