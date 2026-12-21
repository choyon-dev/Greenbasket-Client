import { prefersReducedMotion } from '@/lib/reduced-motion';

/** Mark the places to which products may fly, and the part that holds the picture. */
const TARGET = '[data-cart-target]';
const SOURCE = '[data-product]';
const DURATION_MS = 650;
/** The size of the picture when it arrives, compared with its size at the start. */
const END_SCALE = 0.25;

/** A phone and a computer have their own button. Only one of them is drawn. */
const isDrawn = (element: Element) => element.getBoundingClientRect().width > 0;

const getCentre = (element: Element) => {
  const { left, top, width, height } = element.getBoundingClientRect();
  return { x: left + width / 2, y: top + height / 2 };
};

/** Starts gently and ends in the cart. */
const easeInOut = (time: number) => (time < 0.5 ? 2 * time * time : 1 - (-2 * time + 2) ** 2 / 2);
/** Slow at first and fast at the end, so the path bends towards the cart without going past it. */
const easeIn = (time: number) => time ** 2.2;

/**
 * A copy of the picture travels to the cart, so people see where the product went. Only decoration:
 * the cart has already changed, and nothing waits for the movement.
 *
 * Sideways and up or down move at different speeds, which bends the path. The cart is measured
 * again in every frame, because a hidden header may still be coming back.
 */
export function flyToCart(button: Element): void {
  if (prefersReducedMotion()) return;
  const picture = button.closest(SOURCE)?.querySelector('img');
  const target = [...document.querySelectorAll(TARGET)].find(isDrawn);
  if (!picture || !target) return;

  const from = picture.getBoundingClientRect();
  const start = getCentre(picture);
  const copy = document.createElement('img');
  copy.src = picture.src;
  copy.alt = '';
  Object.assign(copy.style, {
    position: 'fixed',
    zIndex: '60',
    left: `${from.left}px`,
    top: `${from.top}px`,
    width: `${from.width}px`,
    height: `${from.height}px`,
    objectFit: 'contain',
    pointerEvents: 'none',
    willChange: 'transform',
  });
  document.body.append(copy);

  const began = performance.now();
  function move(now: number) {
    const time = Math.min((now - began) / DURATION_MS, 1);
    const end = getCentre(target!);
    const x = (end.x - start.x) * easeInOut(time);
    const y = (end.y - start.y) * easeIn(time);
    const scale = 1 - (1 - END_SCALE) * easeInOut(time);
    copy.style.transform = `translate(${x}px, ${y}px) scale(${scale})`;
    copy.style.opacity = String(time > 0.85 ? (1 - time) / 0.15 : 1);
    if (time < 1) requestAnimationFrame(move);
    else copy.remove();
  }
  requestAnimationFrame(move);
}
