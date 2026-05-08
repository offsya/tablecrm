"use client";

import { useEffect, useState } from "react";

const KEY = "tablecrm_token";

// токен в localStorage чтоб не вводить каждый раз
export function useToken() {
  const [token, setToken] = useState<string | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const t = localStorage.getItem(KEY);
      setToken(t);
    } catch {}
    setReady(true);
  }, []);

  const save = (t: string) => {
    localStorage.setItem(KEY, t);
    setToken(t);
  };

  const clear = () => {
    localStorage.removeItem(KEY);
    setToken(null);
  };

  return { token, ready, save, clear };
}
