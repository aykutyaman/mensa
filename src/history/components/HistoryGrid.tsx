import type { History } from "../../models/domain";
import { HistoryCard } from "./HistoryCard";
import { HistoryEmpty } from "./HistoryEmpty";

type HistoryGridProps = {
  entries: History;
  onCta?: () => void;
};

export const HistoryGrid = ({ entries, onCta }: HistoryGridProps) => {
  const isEmpty = entries.length === 0;
  return (
    <div>
      <h2 className="text-2xl font-medium my-4">
        Your <span className="text-coral">history</span>
      </h2>
      <p>Everything you have recommended, kept locally on this device.</p>
      {isEmpty ? (
        <div className="mt-6">
          <HistoryEmpty onCta={onCta} />
        </div>
      ) : (
        <div className="mt-5 grid grid-cols-2 gap-3.5">
          {entries.map((item) => (
            <HistoryCard key={item.mealId} item={item} />
          ))}
        </div>
      )}
    </div>
  );
};

export default HistoryGrid;
