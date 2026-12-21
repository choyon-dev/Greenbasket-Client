import { Pause, Play } from 'lucide-react';
import { SLIDE_TOGGLE } from './use-auto-slide';

interface SlideStickerProps {
  isPlaying: boolean;
  onToggle: () => void;
}

/**
 * Pauses and plays the slides, which WCAG 2.2.2 asks for. It looks like a price sticker on the corner
 * of the large word, in the colours of the aisle.
 */
export function SlideSticker({ isPlaying, onToggle }: SlideStickerProps) {
  const Icon = isPlaying ? Pause : Play;
  return (
    <button
      type="button"
      {...{ [SLIDE_TOGGLE]: true }}
      aria-label={isPlaying ? 'Pause the aisles' : 'Play the aisles'}
      className="absolute top-1 right-3 z-10 grid size-12 -rotate-8 cursor-pointer place-items-center rounded-full border-2 border-dashed border-(--aisle-ground)/60 bg-(--aisle-ink) text-(--aisle-ground) shadow-[0_0.4rem_0.8rem_rgb(0_0_0/0.25)] outline-offset-3 transition-[rotate,scale,background-color,color] duration-500 hover:scale-105 hover:rotate-0 focus-visible:rotate-0 focus-visible:outline-(--aisle-ink) sm:right-6 lg:top-4 lg:size-14"
      onClick={onToggle}
    >
      <Icon aria-hidden="true" className="size-5 fill-current lg:size-6" />
    </button>
  );
}
