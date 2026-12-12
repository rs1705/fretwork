import { useEffect, useState } from 'preact/hooks';

const read = () => (location.hash.replace(/^#/, '') || '/');
export const navigate = (path: string) => { location.hash = path; window.scrollTo(0, 0); };

export function useRoute(): string[] {
  const [r, setR] = useState(read());
  useEffect(() => {
    const on = () => setR(read());
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  return r.split('/').filter(Boolean);
}
