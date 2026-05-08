"use client";

import { useEffect, useState } from "react";
import { AutoComplete, Spin } from "antd";
import { api } from "@/lib/api";
import type { Contragent } from "@/lib/types";
import { useDebounce } from "@/hooks/useDebounce";
import { onlyDigits } from "@/lib/utils";

type Props = {
  token: string;
  value: Contragent | null;
  onChange: (c: Contragent | null) => void;
};

export default function ClientSearch({ token, value, onChange }: Props) {
  const [q, setQ] = useState(value?.phone || "");
  const debounced = useDebounce(q, 450);
  const [opts, setOpts] = useState<Contragent[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const phone = onlyDigits(debounced);
    if (phone.length < 3) {
      setOpts([]);
      return;
    }

    let cancelled = false;
    setLoading(true);

    api
      .contragents(token, phone)
      .then((res) => {
        if (!cancelled) setOpts(res);
      })
      .catch(() => {
        if (!cancelled) setOpts([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [debounced, token]);

  const options = opts.map((c) => ({
    value: String(c.id),
    label: (
      <div className="flex flex-col">
        <span className="text-sm">{c.name}</span>
        <span className="text-xs text-slate-500">{c.phone || "—"}</span>
      </div>
    ),
    raw: c,
  }));

  return (
    <AutoComplete
      style={{ width: "100%" }}
      placeholder="+7 999 ..."
      value={q}
      options={options}
      notFoundContent={loading ? <Spin size="small" /> : "Ничего не найдено"}
      onSearch={(v) => {
        setQ(v);
        if (value) onChange(null);
      }}
      onSelect={(_v, opt: any) => {
        onChange(opt.raw);
        setQ(opt.raw.phone || opt.raw.name);
      }}
      allowClear
      onClear={() => {
        onChange(null);
        setQ("");
      }}
    />
  );
}
