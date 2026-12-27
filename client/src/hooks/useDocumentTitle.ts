import { useEffect } from 'react';

export function useDocumentTitle(title: string) {
  useEffect(() => {
    document.title = title ? `${title} · Scene1Take2` : 'Scene1Take2';
  }, [title]);
}
