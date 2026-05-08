type CardProps = React.HTMLAttributes<HTMLDivElement> & {
  padding?: string;
};

export function Card({ padding = "p-[18px]", className, children, ...rest }: CardProps) {
  const classes = [
    "border border-border rounded-2xl bg-white shadow-sm",
    "transition-[border-color,transform] duration-150",
    "hover:border-black/[0.18] hover:-translate-y-px",
    padding,
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div {...rest} className={classes}>
      {children}
    </div>
  );
}
