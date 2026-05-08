import { Icon, type IconName } from "./Icon";

type Tone =
  | "navy"
  | "teal"
  | "coral"
  | "gray"
  | "warn"
  | "bad"
  | "teal-soft"
  | "coral-soft"
  | "gray-soft"
  | "warn-soft"
  | "bad-soft";
type Size = "sm" | "md" | "lg";

type BadgeProps = {
  tone?: Tone;
  size?: Size;
  icon?: IconName;
  children: React.ReactNode;
  className?: string;
};

const tones: Record<Tone, string> = {
  navy: "bg-ink text-white",
  teal: "bg-teal text-white",
  coral: "bg-coral text-white",
  gray: "bg-gray text-white",
  warn: "bg-warn text-white",
  bad: "bg-bad text-white",
  "teal-soft": "bg-teal-soft text-teal-ink",
  "coral-soft": "bg-coral-soft text-coral-ink",
  "gray-soft": "bg-gray-soft text-ink-2",
  "warn-soft": "bg-warn-soft text-warn-ink",
  "bad-soft": "bg-bad-soft text-bad-ink",
};

const sizes: Record<Size, string> = {
  sm: "text-[11px] px-2.5 py-1 gap-1",
  md: "text-xs px-3 py-[5px] gap-1.5",
  lg: "text-[13px] px-3.5 py-[7px] gap-1.5",
};

const iconSize: Record<Size, number> = { sm: 11, md: 12, lg: 13 };

export function Badge({
  tone = "navy",
  size = "md",
  icon,
  children,
  className,
}: BadgeProps) {
  const classes = [
    "inline-flex items-center font-medium rounded-full leading-none whitespace-nowrap",
    tones[tone],
    sizes[size],
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <span className={classes}>
      {icon && <Icon name={icon} size={iconSize[size]} />}
      {children}
    </span>
  );
}
