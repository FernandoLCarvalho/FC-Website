/*
 * Kept outside React, so the panel stays open when a language switch remounts
 * the layout. Separate from the store, which loads every answer.
 */
let isOpen = false;
const listeners = new Set<() => void>();

export function subscribe(listener: () => void) {
  listeners.add(listener);

  return () => {
    listeners.delete(listener);
  };
}

export const getIsOpen = () => isOpen;
export const getServerIsOpen = () => false;

export function setIsOpen(next: boolean) {
  isOpen = next;
  listeners.forEach((listener) => listener());
}
