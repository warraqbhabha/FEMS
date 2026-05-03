/**
 * cn — tiny clsx-like helper.
 * Concatenates truthy class strings with spaces.
 * Accepts: strings, arrays, objects ({ "class": cond }), null/false/undefined.
 */
export function cn(...inputs) {
  const out = [];
  for (const item of inputs) {
    if (!item) continue;
    if (typeof item === "string" || typeof item === "number") {
      out.push(item);
    } else if (Array.isArray(item)) {
      const inner = cn(...item);
      if (inner) out.push(inner);
    } else if (typeof item === "object") {
      for (const key of Object.keys(item)) {
        if (item[key]) out.push(key);
      }
    }
  }
  return out.join(" ");
}

export default cn;
