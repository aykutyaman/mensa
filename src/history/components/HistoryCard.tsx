import { useState } from "react";
import type { HistoryEntry } from "../../models/domain";
import { Badge } from "../../ui/Badge";
import { Skeleton } from "../../ui/SkeletonCard";
import { formatShortDate } from "../../utils/date";

export function HistoryCard({
  item,
  onClick,
}: {
  item: HistoryEntry;
  onClick?: () => void;
}) {
  const [imageError, setImageError] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);
  const showImage = Boolean(item.image) && !imageError;

  return (
    <article className="border border-border rounded-[14px] p-3 bg-white flex flex-col gap-3 transition-[border-color,transform] duration-150 hover:border-black/[0.22] hover:-translate-y-px">
      <div className="relative">
        {showImage ? (
          <>
            <img
              src={item.image}
              alt={item.title}
              onLoad={() => setImageLoaded(true)}
              onError={() => setImageError(true)}
              className="w-full h-[140px] object-cover rounded-[10px] border border-border"
            />
            {!imageLoaded && (
              <Skeleton className="absolute inset-0 rounded-[10px]" />
            )}
          </>
        ) : (
          <div
            className="w-full h-[140px] rounded-[10px] border border-border flex items-center justify-center font-mono text-[9px] uppercase tracking-[0.08em] text-ink-3"
            style={{
              background:
                "repeating-linear-gradient(135deg, rgba(15,27,45,0.06) 0 1px, transparent 1px 9px), linear-gradient(180deg, #F1F2F4, #E2E4E8)",
            }}
          >
            thumb
          </div>
        )}
        <div className="absolute top-2.5 left-2.5">
          <Badge
            tone={item.liked ? "teal" : "gray"}
            icon={item.liked ? "thumb-up" : "thumb-down"}
            size="sm"
          >
            {item.liked ? "Liked" : "Passed"}
          </Badge>
        </div>
      </div>
      <div>
        <div className="text-[15px] font-medium text-ink leading-[1.3] truncate">
          {item.title}
        </div>
        <div className="mt-1.5 flex flex-wrap gap-1.5">
          <Badge tone="gray-soft" size="sm">
            {item.inputs.area}
          </Badge>
          <Badge tone="gray-soft" size="sm">
            {item.inputs.ingredient}
          </Badge>
        </div>
        <div className="mt-2.5 pt-2.5 border-t border-border-2 flex justify-between items-center">
          <span className="text-xs text-ink-4 font-light">
            {formatShortDate(item.timestamp)}
          </span>
          <button
            onClick={onClick}
            className="bg-transparent border-none cursor-pointer text-ink-4 p-1 rounded-full inline-flex transition-colors hover:text-ink"
          ></button>
        </div>
      </div>
    </article>
  );
}
