import { useLocation, useNavigate } from 'react-router';

interface PanelState {
  isCartOpen?: boolean;
}

/** Open or closed is part of the browser history, so the back button of a phone closes the cart. */
export function useCartPanel() {
  const navigate = useNavigate();
  const location = useLocation();
  const { pathname, search, hash } = location;
  const isOpen = (location.state as PanelState | null)?.isCartOpen ?? false;

  return {
    isOpen,
    open: () => {
      if (isOpen) return;
      const opened: PanelState = { isCartOpen: true };
      void navigate({ pathname, search, hash }, { state: opened, preventScrollReset: true });
    },
    close: () => void navigate(-1),
  };
}
