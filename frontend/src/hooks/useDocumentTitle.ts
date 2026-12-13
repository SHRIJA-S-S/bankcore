import { useEffect } from 'react';

/** Keeps the browser tab label aligned with the active workspace route. */
export function useDocumentTitle(title: string) {
  useEffect(() => {
    document.title = `${title} · BankCore`;
  }, [title]);
}
