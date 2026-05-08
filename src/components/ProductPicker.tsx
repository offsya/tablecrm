"use client";

import { useEffect, useState } from "react";
import { AutoComplete, InputNumber, Spin } from "antd";
import { Trash2 } from "lucide-react";
import { api } from "@/lib/api";
import type { CartItem, Nomenclature } from "@/lib/types";
import { priceFor } from "@/lib/types";
import { useDebounce } from "@/hooks/useDebounce";
import { money } from "@/lib/utils";
import { Button } from "@/components/ui/button";

type Props = {
  token: string;
  items: CartItem[];
  onChange: (items: CartItem[]) => void;
  priceTypeName: string | null;
};

export default function ProductPicker({ token, items, onChange, priceTypeName }: Props) {
  const [q, setQ] = useState("");
  const debounced = useDebounce(q, 350);
  const [opts, setOpts] = useState<Nomenclature[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);

    api
      .nomenclature(token, debounced || undefined)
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

  const add = (n: Nomenclature) => {
    // если уже есть — увеличиваем кол-во
    const idx = items.findIndex((i) => i.nomenclature.id === n.id);
    if (idx >= 0) {
      const next = items.slice();
      next[idx] = { ...next[idx], quantity: next[idx].quantity + 1 };
      onChange(next);
      return;
    }

    onChange([
      ...items,
      { nomenclature: n, price: priceFor(n, priceTypeName), quantity: 1 },
    ]);
  };

  const update = (id: number, patch: Partial<CartItem>) => {
    onChange(items.map((i) => (i.nomenclature.id === id ? { ...i, ...patch } : i)));
  };

  const remove = (id: number) => {
    onChange(items.filter((i) => i.nomenclature.id !== id));
  };

  const options = opts.map((n) => ({
    value: String(n.id),
    label: (
      <div className="flex justify-between gap-2">
        <span className="truncate">{n.name}</span>
        <span className="text-slate-500">{money(priceFor(n, priceTypeName))} ₽</span>
      </div>
    ),
    raw: n,
  }));

  return (
    <div className="space-y-3">
      <AutoComplete
        style={{ width: "100%" }}
        placeholder="Найти товар..."
        value={q}
        options={options}
        notFoundContent={loading ? <Spin size="small" /> : "Не найдено"}
        onSearch={setQ}
        onSelect={(_v, opt: any) => {
          add(opt.raw);
          setQ("");
        }}
      />

      {items.length === 0 ? (
        <div className="rounded-md border border-dashed p-4 text-center text-sm text-slate-500">
          Товары не выбраны
        </div>
      ) : (
        <ul className="divide-y rounded-md border bg-white">
          {items.map((it) => (
            <li key={it.nomenclature.id} className="flex flex-col gap-2 p-3">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="truncate text-sm font-medium">{it.nomenclature.name}</div>
                  <div className="text-xs text-slate-500">
                    {money(it.price * it.quantity)} ₽
                  </div>
                </div>

                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => remove(it.nomenclature.id)}
                  aria-label="Удалить"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>

              <div className="flex items-center gap-2">
                <InputNumber
                  min={0.001}
                  step={1}
                  value={it.quantity}
                  onChange={(v) => update(it.nomenclature.id, { quantity: Number(v) || 0 })}
                  style={{ width: 110 }}
                />
                <span className="text-xs text-slate-500">×</span>
                <InputNumber
                  min={0}
                  step={1}
                  value={it.price}
                  onChange={(v) => update(it.nomenclature.id, { price: Number(v) || 0 })}
                  style={{ width: 130 }}
                  addonAfter="₽"
                />
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
