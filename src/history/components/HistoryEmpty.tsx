import { Button } from "../../ui/Button";

export function HistoryEmpty({ onCta }: { onCta?: () => void }) {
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
