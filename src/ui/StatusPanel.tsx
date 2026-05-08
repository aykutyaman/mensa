import { Icon, type IconName } from "./Icon";

type Tone = "empty" | "error";

const tonePresets: Record<
  Tone,
  {
    medallionBg: string;
    medallionFg: string;
    padding: string;
    shadow: string;
    defaultIcon: IconName;
    defaultIconSize: number;
  }
> = {
  empty: {
    medallionBg: "bg-coral-soft",
    medallionFg: "text-coral-ink",
    padding: "px-8 pt-12 pb-12",
    shadow: "",
    defaultIcon: "search",
    defaultIconSize: 22,
  },
  error: {
    medallionBg: "bg-bad-soft",
    medallionFg: "text-bad",
    padding: "px-8 pt-10 pb-7",
    shadow: "shadow-md",
    defaultIcon: "alert",
    defaultIconSize: 24,
  },
};

type StatusPanelProps = {
  tone: Tone;
  icon?: IconName;
  iconSize?: number;
  title: React.ReactNode;
  body?: React.ReactNode;
  actions?: React.ReactNode;
  footer?: React.ReactNode;
};

function StatusPanel({
  tone,
  icon,
  iconSize,
  title,
  body,
  actions,
  footer,
}: StatusPanelProps) {
  const preset = tonePresets[tone];
  const resolvedIcon = icon ?? preset.defaultIcon;
  const resolvedSize = iconSize ?? preset.defaultIconSize;

  return (
    <div
      className={`border border-border rounded-2xl bg-white text-center ${preset.padding} ${preset.shadow}`}
    >
      <div
        className={`w-14 h-14 mx-auto mb-4 rounded-full inline-flex items-center justify-center ${preset.medallionBg} ${preset.medallionFg}`}
      >
        <Icon name={resolvedIcon} size={resolvedSize} />
      </div>

      <h2 className="text-2xl font-medium text-ink leading-[1.3] tracking-[-0.01em] m-0">
        {title}
      </h2>

      {body && (
        <p className="mt-2.5 mx-auto max-w-[400px] text-sm text-ink-3 leading-[1.7]">
          {body}
        </p>
      )}

      {actions && (
        <div className="mt-6 flex gap-2.5 justify-center flex-wrap">{actions}</div>
      )}

      {footer && <div className="mt-7 pt-5 border-t border-border-2">{footer}</div>}
    </div>
  );
}

type WrapperProps = Omit<StatusPanelProps, "tone">;

export function EmptyState(props: WrapperProps) {
  return <StatusPanel tone="empty" {...props} />;
}

export function ErrorState(props: WrapperProps) {
  return <StatusPanel tone="error" {...props} />;
}
