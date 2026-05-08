"use client";

import { useEffect, useMemo, useState } from "react";
import { Select, message } from "antd";
import { api } from "@/lib/api";
import type {
  Contragent,
  Organization,
  Paybox,
  PriceType,
  SalePayload,
  Warehouse,
  CartItem,
} from "@/lib/types";
import { orgName } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { money } from "@/lib/utils";
import ClientSearch from "./ClientSearch";
import ProductPicker from "./ProductPicker";

type Props = {
  token: string;
  onLogout: () => void;
};

export default function OrderForm({ token, onLogout }: Props) {
  const [orgs, setOrgs] = useState<Organization[]>([]);
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [payboxes, setPayboxes] = useState<Paybox[]>([]);
  const [priceTypes, setPriceTypes] = useState<PriceType[]>([]);

  const [organization, setOrganization] = useState<number | null>(null);
  const [warehouse, setWarehouse] = useState<number | null>(null);
  const [paybox, setPaybox] = useState<number | null>(null);
  const [priceType, setPriceType] = useState<number | null>(null);

  const [client, setClient] = useState<Contragent | null>(null);
  const [items, setItems] = useState<CartItem[]>([]);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState<null | "draft" | "post">(null);

  // подтягиваем все справочники одним махом
  useEffect(() => {
    let cancelled = false;

    Promise.all([
      api.organizations(token),
      api.warehouses(token),
      api.payboxes(token),
      api.priceTypes(token),
    ])
      .then(([o, w, p, pt]) => {
        if (cancelled) return;
        setOrgs(o);
        setWarehouses(w);
        setPayboxes(p);
        setPriceTypes(pt);

        // дефолты — первый из списка, чтоб руками не тыкать каждый раз
        if (o[0]) setOrganization(o[0].id);
        if (w[0]) setWarehouse(w[0].id);
        if (p[0]) setPaybox(p[0].id);
        if (pt[0]) setPriceType(pt[0].id);
      })
      .catch((e) => {
        message.error("Не удалось загрузить справочники: " + (e?.message || ""));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [token]);

  const total = useMemo(
    () => items.reduce((acc, i) => acc + i.price * i.quantity, 0),
    [items]
  );

  const submit = async (post: boolean) => {
    if (items.length === 0) {
      message.warning("Добавьте хотя бы один товар");
      return;
    }

    const payload: SalePayload = {
      priority: 0,
      dated: Math.floor(Date.now() / 1000),
      operation: "Заказ",
      tax_included: true,
      tax_active: true,
      goods: items.map((i) => ({
        price: i.price,
        quantity: i.quantity,
        unit: i.nomenclature.unit ?? null,
        discount: 0,
        sum_discounted: 0,
        nomenclature: i.nomenclature.id,
      })),
      settings: {},
      contragent: client?.id ?? null,
      organization,
      warehouse,
      paybox,
      // status=true → провести, false → черновик
      status: post,
      paid_rubles: total,
      paid_lt: 0,
    };

    setSubmitting(post ? "post" : "draft");
    try {
      await api.createSale(token, payload);
      message.success(post ? "Продажа создана и проведена" : "Продажа создана");
      setItems([]);
      setClient(null);
    } catch (e: any) {
      message.error("Ошибка: " + (e?.message || "не удалось создать продажу"));
    } finally {
      setSubmitting(null);
    }
  };

  return (
    <div className="space-y-4 pb-32">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Новый заказ</h1>
        <Button variant="ghost" size="sm" onClick={onLogout}>
          Сменить токен
        </Button>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Клиент</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <Label>Телефон</Label>
          <ClientSearch token={token} value={client} onChange={setClient} />
          {client && (
            <div className="text-sm text-slate-600">
              Выбран: <span className="font-medium">{client.name}</span>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Параметры</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-3">
          <div className="space-y-1.5">
            <Label>Организация</Label>
            <Select
              style={{ width: "100%" }}
              value={organization ?? undefined}
              onChange={setOrganization}
              loading={loading}
              options={orgs.map((o) => ({ value: o.id, label: orgName(o) }))}
              placeholder="Не выбрана"
            />
          </div>

          <div className="space-y-1.5">
            <Label>Склад</Label>
            <Select
              style={{ width: "100%" }}
              value={warehouse ?? undefined}
              onChange={setWarehouse}
              loading={loading}
              options={warehouses.map((w) => ({ value: w.id, label: w.name }))}
              placeholder="Не выбран"
            />
          </div>

          <div className="space-y-1.5">
            <Label>Счёт</Label>
            <Select
              style={{ width: "100%" }}
              value={paybox ?? undefined}
              onChange={setPaybox}
              loading={loading}
              options={payboxes.map((p) => ({ value: p.id, label: p.name }))}
              placeholder="Не выбран"
            />
          </div>

          <div className="space-y-1.5">
            <Label>Тип цены</Label>
            <Select
              style={{ width: "100%" }}
              value={priceType ?? undefined}
              onChange={setPriceType}
              loading={loading}
              options={priceTypes.map((p) => ({ value: p.id, label: p.name }))}
              placeholder="Не выбран"
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Товары</CardTitle>
        </CardHeader>
        <CardContent>
          <ProductPicker
            token={token}
            items={items}
            onChange={setItems}
            priceTypeName={priceTypes.find((p) => p.id === priceType)?.name ?? null}
          />
        </CardContent>
      </Card>

      {/* нижняя плашка с итогом и кнопками — приклеена к низу на мобиле */}
      <div className="fixed inset-x-0 bottom-0 border-t bg-white/95 backdrop-blur">
        <div className="container max-w-md space-y-3 py-3">
          <div className="flex items-center justify-between">
            <span className="text-sm text-slate-500">Итого</span>
            <span className="text-lg font-semibold">{money(total)} ₽</span>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <Button
              variant="outline"
              disabled={!!submitting}
              onClick={() => submit(false)}
            >
              {submitting === "draft" ? "..." : "Создать"}
            </Button>
            <Button
              disabled={!!submitting}
              onClick={() => submit(true)}
            >
              {submitting === "post" ? "..." : "Создать и провести"}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
