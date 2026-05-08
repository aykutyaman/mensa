type Tab = "recommend" | "history";

type WizardLayoutProps = {
  active: Tab;
  onTabChange?: (tab: Tab) => void;
  maxColumnWidth?: number;
  children: React.ReactNode;
};

const TABS: ReadonlyArray<{ key: Tab; label: string }> = [
  { key: "recommend", label: "Recommend" },
  { key: "history", label: "History" },
];

export function WizardLayout({
  active,
  onTabChange,
  maxColumnWidth = 560,
  children,
}: WizardLayoutProps) {
  return (
    <div className="bg-white text-ink pt-8 pb-[60px]">
      <header className="max-w-[720px] mx-auto px-8 pb-5 mb-9 flex items-center justify-between border-b border-border">
        <div className="flex items-baseline gap-2">
          <span className="text-[22px] font-semibold text-coral leading-none tracking-[-0.01em]">
            Recipe
          </span>
          <span className="text-[22px] font-semibold text-ink leading-none tracking-[-0.01em]">
            Recommender
          </span>
        </div>
        <nav role="tablist" className="flex gap-1 p-1 rounded-full bg-gray-soft">
          {TABS.map(({ key, label }) => {
            const on = active === key;
            return (
              <button
                key={key}
                role="tab"
                aria-selected={on}
                onClick={() => onTabChange?.(key)}
                className={[
                  "px-[18px] py-[9px] rounded-full text-[13.5px] leading-none transition cursor-pointer",
                  on
                    ? "bg-ink text-white font-medium"
                    : "bg-transparent text-ink-2 font-normal hover:bg-white",
                ].join(" ")}
              >
                {label}
              </button>
            );
          })}
        </nav>
      </header>
      <main className="mx-auto px-8" style={{ maxWidth: maxColumnWidth }}>
        {children}
      </main>
    </div>
  );
}
