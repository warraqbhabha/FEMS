import React from "react";
import { cn } from "../lib/cn";
import Badge from "./ui/Badge";
import { timeAgo } from "../lib/format";

/**
 * AnnouncementCard — shared renderer for an announcement.
 *
 * Props:
 *   announcement: { title, body, scope, postedByName, postedBy, author, createdAt, postedAt, at, date }
 *   dense?: bool — when true, body is line-clamped to 2 lines.
 *   className?: string
 */
const AnnouncementCard = ({ announcement, dense = false, className }) => {
  if (!announcement) return null;
  const a = announcement;
  const scope = a.scope || "All";
  const scopeLabel = scope === "All" ? "All sites" : scope;
  const postedBy = a.postedByName || a.postedBy?.name || a.author || "—";
  const at = a.createdAt || a.postedAt || a.at || a.date;

  return (
    <div className={cn("min-w-0", className)}>
      <div className="flex items-start justify-between gap-3 mb-1">
        <h3 className="font-display text-sm sm:text-base font-semibold text-ink leading-tight min-w-0">
          {a.title || "Untitled"}
        </h3>
        <Badge variant={scope === "All" ? "brand" : "neutral"}>
          {scopeLabel}
        </Badge>
      </div>
      {a.body && (
        <p
          className={cn(
            "text-sm text-ink leading-relaxed",
            dense ? "line-clamp-2 text-ink-muted" : "whitespace-pre-wrap"
          )}
        >
          {a.body}
        </p>
      )}
      <p className="text-[11px] text-ink-muted mt-2">
        Posted by <span className="font-medium text-ink">{postedBy}</span>
        {" · "}
        {timeAgo(at)}
        {" · "}
        {scopeLabel}
      </p>
    </div>
  );
};

export default AnnouncementCard;
