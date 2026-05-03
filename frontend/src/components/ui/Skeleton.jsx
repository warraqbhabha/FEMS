import React from "react";
import { cn } from "../../lib/cn";

/**
 * Skeleton — pulse-loading placeholder block.
 *
 * Props:
 *   className — sizing utilities (h-*, w-*, rounded-*)
 *   as — element tag (default div)
 */
const Skeleton = ({ className, as: Tag = "div", ...rest }) => (
  <Tag
    className={cn("animate-pulse bg-slate-200/70 rounded-md", className)}
    {...rest}
  />
);

export default Skeleton;
