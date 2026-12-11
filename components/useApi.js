'use client';
import { useRef, useState } from 'react';

export function useApi() {
  const [state, setState] = useState({ data: null, error: '', loading: false });
  const latest = useRef(0);

  async function load(url, options) {
    const id = ++latest.current;
    setState({ data: null, error: '', loading: true });
    try {
      const res = await fetch(url, options);
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Request failed');
      if (id === latest.current) setState({ data: json.data, error: '', loading: false });
    } catch (e) {
      if (id === latest.current) setState({ data: null, error: e.message, loading: false });
    }
  }
  return { ...state, load };
}
