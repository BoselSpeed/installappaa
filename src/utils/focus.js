const FORCE_RING_CLASS = 'force-focus-ring';

export const focusWithRing = (element) => {
  if (!element || typeof element.focus !== 'function') return;

  element.classList.add(FORCE_RING_CLASS);
  try {
    element.focus({ focusVisible: true });
  } catch {
    element.focus();
  }
  element.addEventListener(
    'blur',
    () => element.classList.remove(FORCE_RING_CLASS),
    { once: true }
  );
};
