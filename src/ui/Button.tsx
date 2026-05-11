import { Icon, type IconName } from "./Icon";

type Variant = "primary" | "navy" | "outline" | "ghost" | "like" | "dislike";
type Size = "sm" | "md" | "lg";

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  size?: Size;
  icon?: IconName;
  iconRight?: IconName;
  full?: boolean;
};

const variants: Record<Variant, string> = {
  primary:
    "bg-coral text-white border-coral shadow-sm hover:bg-coral-hover hover:border-coral-hover",
  navy: "bg-ink text-white border-ink hover:bg-[#1A2A45]",
  outline: "bg-white text-ink border-border hover:bg-bg-soft hover:border-black/[0.18]",
  ghost: "bg-transparent text-ink-2 border-transparent hover:bg-gray-soft",
  like: "bg-teal-soft text-teal-ink border-transparent hover:bg-[#CFEEE3] aria-pressed:bg-teal-ink aria-pressed:text-white",
  dislike:
    "bg-gray-soft text-ink-2 border-transparent hover:bg-[#E6E7EA] aria-pressed:bg-ink aria-pressed:text-white",
};

const sizes: Record<Size, string> = {
  sm: "px-4 py-2 text-[13px] gap-1.5",
  md: "px-[22px] py-3 text-sm gap-2",
  lg: "px-7 py-3.5 text-base gap-2.5",
};

const iconSize: Record<Size, number> = { sm: 13, md: 14, lg: 16 };

export function Button({
  variant = "primary",
  size = "md",
  icon,
  iconRight,
  full,
  className,
  children,
  ...rest
}: ButtonProps) {
  const classes = [
    "inline-flex items-center justify-center",
    "font-medium rounded-full border whitespace-nowrap leading-none",
    "transition focus-visible:outline-none focus-visible:shadow-focus",
    "active:translate-y-px cursor-pointer",
    "disabled:opacity-50 disabled:cursor-not-allowed",
    full && "w-full",
    variants[variant],
    sizes[size],
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <button {...rest} className={classes}>
      {icon && <Icon name={icon} size={iconSize[size]} />}
      {children && <span>{children}</span>}
      {iconRight && <Icon name={iconRight} size={iconSize[size]} />}
    </button>
  );
}
