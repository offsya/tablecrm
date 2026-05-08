import type {
  Contragent,
  Nomenclature,
  Organization,
  Paybox,
  PriceType,
  SalePayload,
  Warehouse,
} from "./types";

const BASE = process.env.NEXT_PUBLIC_API_BASE || "https://app.tablecrm.com/api/v1";


// у апишки токен везде в query, не в хедерах. так уж есть.
function url(path: string, token: string, params: Record<string, string | number | undefined> = {}) {
  const u = new URL(BASE + path);
  u.searchParams.set("token", token);
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== "") u.searchParams.set(k, String(v));
  }
  return u.toString();
}


async function getJson<T>(u: string): Promise<T> {
  const r = await fetch(u, { cache: "no-store" });
  if (!r.ok) throw new Error(`${r.status} ${r.statusText}`);
  return r.json();
}


// бэк роняет POST на сырой кириллице в JSON-body — гоним всё что > 0x7F в \uXXXX
function asciiJson(value: unknown) {
  return JSON.stringify(value).replace(/[-￿]/g, (c) =>
    "\\u" + c.charCodeAt(0).toString(16).padStart(4, "0")
  );
}


// в ответах апишки то result, то прямой массив — разворачиваем
function unwrap<T>(data: any): T[] {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.result)) return data.result;
  if (Array.isArray(data?.results)) return data.results;
  return [];
}


export const api = {
  contragents: async (token: string, phone?: string) => {
    const data = await getJson<any>(url("/contragents/", token, { phone, limit: 20 }));
    return unwrap<Contragent>(data);
  },

  warehouses: async (token: string) => {
    const data = await getJson<any>(url("/warehouses/", token));
    return unwrap<Warehouse>(data);
  },

  payboxes: async (token: string) => {
    const data = await getJson<any>(url("/payboxes/", token));
    return unwrap<Paybox>(data);
  },

  organizations: async (token: string) => {
    const data = await getJson<any>(url("/organizations/", token));
    return unwrap<Organization>(data);
  },

  priceTypes: async (token: string) => {
    const data = await getJson<any>(url("/price_types/", token));
    return unwrap<PriceType>(data);
  },

  // with_prices=true чтоб получить prices[] с ценами по типам
  nomenclature: async (token: string, q?: string) => {
    const data = await getJson<any>(
      url("/nomenclature/", token, { name: q, limit: 50, with_prices: "true" })
    );
    return unwrap<Nomenclature>(data);
  },

  createSale: async (token: string, payload: SalePayload) => {
    // body — массив, даже если документ один
    const r = await fetch(url("/docs_sales/", token), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: asciiJson([payload]),
    });
    if (!r.ok) {
      const text = await r.text().catch(() => "");
      throw new Error(text || `${r.status} ${r.statusText}`);
    }
    return r.json();
  },
};
