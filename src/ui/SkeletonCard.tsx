import { Card } from "./Card";

export function Skeleton({
  className,
  style,
}: {
  className?: string;
  style?: React.CSSProperties;
}) {
  return (
    <div
      className={`animate-shimmer ${className ?? ""}`}
      style={{
        background:
          "linear-gradient(90deg, var(--color-gray-soft) 0%, #E8EAEE 50%, var(--color-gray-soft) 100%)",
        backgroundSize: "200% 100%",
        ...style,
      }}
    />
  );
}

export function SkeletonCard() {
  return (
    <Card>
      <Skeleton className="h-[280px] rounded-xl" />

      <div className="flex gap-2 mt-[18px]">
        <Skeleton className="w-16 h-[22px] rounded-full" />
        <Skeleton className="w-[72px] h-[22px] rounded-full" />
        <Skeleton className="w-[88px] h-[22px] rounded-full" />
      </div>

      <Skeleton className="mt-3.5 h-[30px] w-[72%] rounded-md" />
      <Skeleton className="mt-2.5 h-3.5 w-[92%] rounded" />
      <Skeleton className="mt-1.5 h-3.5 w-[68%] rounded" />

      <div className="mt-[22px] pt-[18px] border-t border-border-2 flex gap-2">
        <Skeleton className="flex-1 h-11 rounded-full" />
        <Skeleton className="flex-1 h-11 rounded-full" />
      </div>
    </Card>
  );
}
