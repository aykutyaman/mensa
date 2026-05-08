import { useState } from "react";
import { Badge } from "./Badge";
import { Button } from "./Button";
import { Icon } from "./Icon";

export type HistoryItem = {
  id: string;
  title: string;
  area: string;
  ingredient: string;
  date: string;
  liked: boolean;
  imageUrl?: string;
  source?: string;
};

type Filter = "all" | "liked" | "disliked";

type HistoryGridProps = {
  items: HistoryItem[];
  onItemClick?: (item: HistoryItem) => void;
  onGetRecommendation?: () => void;
};

export function HistoryGrid({
  items,
  onItemClick,
  onGetRecommendation,
}: HistoryGridProps) {
  const [filter, setFilter] = useState<Filter>("all");
  const isEmpty = items.length === 0;

  const liked = items.filter((i) => i.liked).length;
  const disliked = items.length - liked;
  const totals: Record<Filter, number> = { all: items.length, liked, disliked };

  const filtered = items.filter((i) => {
    if (filter === "all") return true;
    if (filter === "liked") return i.liked;
    return !i.liked;
  });

  return (
    <div>
      <div className="flex items-center justify-between flex-wrap gap-3">
        <FilterChips
          filter={filter}
          onChange={setFilter}
          totals={totals}
          dimmed={isEmpty}
        />
        {!isEmpty && <div className="text-xs text-ink-4">{items.length} total</div>}
      </div>

      {isEmpty ? (
        <div className="mt-6">
          <HistoryEmpty onCta={onGetRecommendation} />
        </div>
      ) : (
        <div className="mt-5 grid grid-cols-2 gap-3.5">
          {filtered.map((item) => (
            <HistoryCard
              key={item.id}
              item={item}
              onClick={onItemClick ? () => onItemClick(item) : undefined}
            />
          ))}
        </div>
      )}
    </div>
  );
}

const FILTERS: ReadonlyArray<{ key: Filter; label: string }> = [
  { key: "all", label: "All" },
  { key: "liked", label: "Liked" },
  { key: "disliked", label: "Disliked" },
];

function FilterChips({
  filter,
  onChange,
  totals,
  dimmed,
}: {
  filter: Filter;
  onChange: (f: Filter) => void;
  totals: Record<Filter, number>;
  dimmed?: boolean;
}) {
  return (
    <div
      className={`flex flex-wrap gap-2 ${
        dimmed ? "opacity-[0.45] pointer-events-none" : ""
      }`}
    >
      {FILTERS.map(({ key, label }) => {
        const on = filter === key;
        const count = totals[key];
        return (
          <button
            key={key}
            onClick={() => onChange(key)}
            className={[
              "inline-flex items-center gap-2 px-4 py-[9px] rounded-full text-[13px] leading-none transition cursor-pointer border",
              on
                ? "bg-ink text-white border-ink font-medium"
                : "bg-white text-ink-2 border-border font-normal hover:border-black/[0.18]",
            ].join(" ")}
          >
            {label}
            <span
              className={`text-[11px] px-2 py-0.5 rounded-full font-medium ${
                on ? "bg-white/[0.18] text-white/85" : "bg-gray-soft text-ink-4"
              }`}
            >
              {count}
            </span>
          </button>
        );
      })}
    </div>
  );
}

function HistoryCard({ item, onClick }: { item: HistoryItem; onClick?: () => void }) {
  const [imageError, setImageError] = useState(false);
  const showImage = Boolean(item.imageUrl) && !imageError;

  return (
    <article className="border border-border rounded-[14px] p-3 bg-white flex flex-col gap-3 transition-[border-color,transform] duration-150 hover:border-black/[0.18] hover:-translate-y-px">
      <div className="relative">
        {showImage ? (
          <img
            src={item.imageUrl}
            alt={item.title}
            onError={() => setImageError(true)}
            className="w-full h-[140px] object-cover rounded-[10px] border border-border"
          />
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
            {item.area}
          </Badge>
          <Badge tone="gray-soft" size="sm">
            {item.ingredient}
          </Badge>
        </div>
        <div className="mt-2.5 pt-2.5 border-t border-border-2 flex justify-between items-center">
          <span className="text-xs text-ink-4 font-light">{item.date}</span>
          <button
            onClick={onClick}
            className="bg-transparent border-none cursor-pointer text-ink-4 p-1 rounded-full inline-flex transition-colors hover:text-ink"
          >
            <Icon name="external" size={14} />
          </button>
        </div>
      </div>
    </article>
  );
}

function HistoryEmpty({ onCta }: { onCta?: () => void }) {
  return (
    <div className="border border-border rounded-2xl px-8 py-12 text-center bg-white">
      <div className="mx-auto mb-6 max-w-[300px] opacity-55 border border-border rounded-[14px] p-3 bg-white text-left">
        <div
          className="h-[120px] rounded-[10px] border border-border-2"
          style={{
            background:
              "repeating-linear-gradient(135deg, rgba(0,0,0,0.10) 0 1px, transparent 1px 7px), #FAFAFA",
          }}
        />
        <div className="h-3 w-[70%] bg-gray-soft rounded mt-3"></div>
        <div className="flex gap-1.5 mt-2">
          <div className="h-[18px] w-12 bg-gray-soft rounded-full"></div>
          <div className="h-[18px] w-[60px] bg-gray-soft rounded-full"></div>
        </div>
      </div>

      <h2 className="text-2xl font-medium text-ink leading-[1.3] tracking-[-0.01em] m-0">
        Nothing here yet.
      </h2>
      <p className="mt-2.5 mx-auto max-w-[380px] text-sm text-ink-3 leading-[1.7]">
        Get your first recommendation, then say{" "}
        <span className="text-teal-ink font-medium">Like</span> or{" "}
        <span className="text-ink font-medium">Dislike</span> - we'll keep track for you.
      </p>

      <div className="mt-5">
        <Button variant="primary" iconRight="sparkle" onClick={onCta}>
          Get a recommendation
        </Button>
      </div>
    </div>
  );
}
