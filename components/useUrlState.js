'use client';
import { useEffect, useState } from 'react';

/** Read starting values from the page URL once, and write searches back so links can be shared. */
export function useUrlInit(onInit) {
  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    if ([...p.keys()].length) onInit(p);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}

export function setUrl(params) {
  const q = new URLSearchParams(Object.entries(params).filter(([, v]) => v)).toString();
  window.history.replaceState(null, '', q ? `?${q}` : window.location.pathname);
}

/** Last few searches kept in this browser only (never PNRs). */
export function useRecent(key, max = 5) {
  const [items, setItems] = useState([]);
  useEffect(() => {
    try { setItems(JSON.parse(localStorage.getItem(key)) || []); } catch { /* ignore */ }
  }, [key]);
  const add = (item) => {
    setItems((prev) => {
      const next = [item, ...prev.filter((x) => JSON.stringify(x) !== JSON.stringify(item))].slice(0, max);
      try { localStorage.setItem(key, JSON.stringify(next)); } catch { /* ignore */ }
      return next;
    });
  };
  return [items, add];
}
