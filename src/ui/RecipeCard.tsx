import { useState } from "react";
import { Card } from "./Card";
import { Badge } from "./Badge";
import { Button } from "./Button";
import { Icon } from "./Icon";
import { Skeleton } from "./SkeletonCard";
import type { MealDetail } from "../models/domain";

type RecipeCardProps = {
  meal: MealDetail;
  onLike?: () => void;
  onDislike?: () => void;
};

export function RecipeCard({ meal, onLike, onDislike }: RecipeCardProps) {
  const [imageError, setImageError] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);
  const showImage = Boolean(meal.image) && !imageError;

  const liked = meal.liked === true;
  const disliked = meal.liked === false;

  return (
    <Card>
      <div className="relative">
        {showImage ? (
          <>
            <img
              src={meal.image}
              alt={meal.title}
              onLoad={() => setImageLoaded(true)}
              onError={() => setImageError(true)}
              className="w-full aspect-[4/3] object-cover rounded-xl border border-border"
            />
            {!imageLoaded && (
              <Skeleton className="absolute inset-0 rounded-xl" />
            )}
          </>
        ) : (
          <div
            className="w-full aspect-[4/3] rounded-xl border border-border flex items-center justify-center font-mono text-[11px] uppercase tracking-[0.08em] text-ink-3"
            style={{
              background:
                "repeating-linear-gradient(135deg, rgba(15,27,45,0.06) 0 1px, transparent 1px 9px), linear-gradient(180deg, #F1F2F4, #E2E4E8)",
            }}
          >
            recipe photo
          </div>
        )}
        <div className="absolute top-3.5 left-3.5 flex gap-1.5">
          <Badge tone="navy">{meal.area}</Badge>
          <Badge tone="coral">{meal.category}</Badge>
        </div>
      </div>

      <h2 className="text-[26px] font-medium text-ink leading-[1.3] tracking-[-0.01em] mt-[18px]">
        {meal.title}
      </h2>

      <div className="flex items-center gap-3 flex-wrap mt-2">
        <span className="text-xs text-ink-3 font-light">meal #{meal.id}</span>
        {meal.sourceUrl && (
          <a
            href={meal.sourceUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 text-[13px] font-medium text-coral no-underline"
          >
            View full recipe
            <Icon name="external" size={12} />
          </a>
        )}
      </div>

      <div className="mt-5 pt-[18px] border-t border-border-2">
        <div className="text-xs font-medium text-ink-3 mb-2.5">How is this match?</div>
        <div className="flex gap-2.5">
          <Button
            variant="like"
            icon="thumb-up"
            full
            onClick={onLike}
            aria-pressed={liked}
            className={disliked ? "opacity-60" : undefined}
          >
            Like - save it
          </Button>
          <Button
            variant="dislike"
            icon="thumb-down"
            full
            onClick={onDislike}
            aria-pressed={disliked}
            className={liked ? "opacity-60" : undefined}
          >
            Dislike
          </Button>
        </div>
      </div>
    </Card>
  );
}
