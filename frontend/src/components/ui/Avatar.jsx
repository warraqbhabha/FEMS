import React from "react";
import { cn } from "../../lib/cn";

const SIZE = {
  sm: "h-7 w-7 text-[10px]",
  md: "h-9 w-9 text-xs",
  lg: "h-12 w-12 text-sm",
};

const TONE = [
  "bg-brand-100 text-brand-800",
  "bg-accent-100 text-accent-800",
  "bg-sky-100 text-sky-800",
  "bg-violet-100 text-violet-800",
];

function getInitials(name) {
  if (!name) return "?";
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function toneFor(name) {
  if (!name) return TONE[0];
  let h = 0;
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) >>> 0;
  return TONE[h % TONE.length];
}

/**
 * Avatar — initials in a tinted circle.
 *
 * Props:
 *   name    — used for initials + tone hash
 *   size    — sm | md | lg (default md)
 *   tone    — override; otherwise hashed from name
 */
const Avatar = ({ name, size = "md", tone, className, ...rest }) => {
  return (
    <span
      className={cn(
        "inline-flex items-center justify-center rounded-full font-semibold uppercase select-none",
        SIZE[size],
        tone || toneFor(name),
        className
      )}
      title={name}
      {...rest}
    >
      {getInitials(name)}
    </span>
  );
};

export default Avatar;
