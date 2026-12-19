import { ArrowDown, ArrowUp } from 'lucide-react';

interface OrderButtonsProps {
  /** Names the entry for screen readers. */
  name: string;
  index: number;
  count: number;
  isDisabled?: boolean;
  onMove: (from: number, to: number) => void;
}

/** Moves an entry of a list up or down. Works with a mouse, a finger and the keyboard. */
export function OrderButtons({ name, index, count, isDisabled, onMove }: OrderButtonsProps) {
  return (
    <div className="relative flex shrink-0">
      <button
        type="button"
        aria-label={`Move ${name} up`}
        className="btn btn-circle btn-ghost"
        disabled={isDisabled || index === 0}
        onClick={() => onMove(index, index - 1)}
      >
        <ArrowUp aria-hidden="true" className="size-5" />
      </button>
      <button
        type="button"
        aria-label={`Move ${name} down`}
        className="btn btn-circle btn-ghost"
        disabled={isDisabled || index === count - 1}
        onClick={() => onMove(index, index + 1)}
      >
        <ArrowDown aria-hidden="true" className="size-5" />
      </button>
    </div>
  );
}
