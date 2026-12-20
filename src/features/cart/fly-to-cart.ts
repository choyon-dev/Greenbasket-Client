/** Mark the places to which products may fly, and the part that holds the picture. */
const TARGET = '[data-cart-target]';
const SOURCE = '[data-product]';
const DURATION_MS = 600;

const isOnScreen = (element: Element) => {
  const { width, top, bottom } = element.getBoundingClientRect();
  return width > 0 && bottom > 0 && top < window.innerHeight;
};

/**
 * A copy of the picture travels to the cart, so people see where the product went. Only decoration:
 * the cart has already changed, and nothing waits for the movement.
 */
export function flyToCart(button: Element): void {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const picture = button.closest(SOURCE)?.querySelector('img');
  const target = [...document.querySelectorAll(TARGET)].find(isOnScreen);
  if (!picture || !target) return;

  const from = picture.getBoundingClientRect();
  const to = target.getBoundingClientRect();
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
  });
  document.body.append(copy);

  const x = to.left + to.width / 2 - from.left - from.width / 2;
  const y = to.top + Math.min(to.height / 2, 60) - from.top - from.height / 2;
  const turn = x > 0 ? 14 : -14;
  copy.animate(
    [
      { transform: 'none' },
      {
        transform: `translate(${x * 0.55}px, ${Math.min(y, 0) - 70}px) scale(.8) rotate(${turn}deg)`,
        offset: 0.5,
      },
      { transform: `translate(${x}px, ${y}px) scale(.3) rotate(${turn * 2}deg)`, opacity: 0.9 },
    ],
    { duration: DURATION_MS, easing: 'cubic-bezier(.45,.05,.4,1)' },
  ).onfinish = () => copy.remove();
}
