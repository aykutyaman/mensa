import { match } from "ts-pattern";

export type IconName =
  | "arrow-left"
  | "arrow-right"
  | "check"
  | "check-circle"
  | "x"
  | "search"
  | "refresh"
  | "thumb-up"
  | "thumb-down"
  | "external"
  | "sparkle"
  | "alert"
  | "chevron-down";

type IconProps = {
  name: IconName;
  size?: number;
  stroke?: number;
  className?: string;
};

export function Icon({ name, size = 16, stroke = 1.6, className }: IconProps) {
  const body = match(name)
    .with("arrow-left", () => <path d="M15 6l-6 6 6 6" />)
    .with("arrow-right", () => <path d="M9 6l6 6-6 6" />)
    .with("check", () => <path d="M5 12l4 4 10-10" />)
    .with("check-circle", () => (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M8 12l3 3 5-6" />
      </>
    ))
    .with("x", () => <path d="M6 6l12 12M18 6L6 18" />)
    .with("search", () => (
      <>
        <circle cx="11" cy="11" r="6" />
        <path d="M20 20l-4-4" />
      </>
    ))
    .with("refresh", () => (
      <>
        <path d="M3 12a9 9 0 0 1 15.5-6.3M21 4v5h-5" />
        <path d="M21 12a9 9 0 0 1-15.5 6.3M3 20v-5h5" />
      </>
    ))
    .with("thumb-up", () => (
      <path d="M7 10v10H4V10zM7 10l4-7c1.5 0 2 1 2 2v4h5a2 2 0 0 1 2 2.3l-1.2 6A2 2 0 0 1 16.8 19H7" />
    ))
    .with("thumb-down", () => (
      <path d="M17 14V4h3v10zM17 14l-4 7c-1.5 0-2-1-2-2v-4H6a2 2 0 0 1-2-2.3l1.2-6A2 2 0 0 1 7.2 5H17" />
    ))
    .with("external", () => (
      <>
        <path d="M14 4h6v6" />
        <path d="M20 4l-9 9" />
        <path d="M19 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h5" />
      </>
    ))
    .with("sparkle", () => (
      <path d="M12 3l1.8 5.4L19 10l-5.2 1.6L12 17l-1.8-5.4L5 10l5.2-1.6z" />
    ))
    .with("alert", () => (
      <>
        <path d="M12 3L2 20h20z" />
        <path d="M12 10v4" />
        <circle cx="12" cy="17" r="0.6" fill="currentColor" />
      </>
    ))
    .with("chevron-down", () => <path d="M6 9l6 6 6-6" />)
    .exhaustive();

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={stroke}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      {body}
    </svg>
  );
}
