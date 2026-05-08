// то что реально используем — остальные поля АПИ молча игнорим

export type Contragent = {
  id: number;
  name: string;
  phone?: string | null;
};

export type Warehouse = {
  id: number;
  name: string;
};

export type Paybox = {
  id: number;
  name: string;
};

// у организаций нет поля name — есть short/work/full
export type Organization = {
  id: number;
  short_name?: string | null;
  work_name?: string | null;
  full_name?: string | null;
};

export function orgName(o: Organization) {
  return o.short_name || o.work_name || o.full_name || `Организация #${o.id}`;
}

export type PriceType = {
  id: number;
  name: string;
};

export type Nomenclature = {
  id: number;
  name: string;
  unit?: number | null;
  unit_name?: string | null;
  // прайсы приходят массивом с именем типа цены, не id
  prices?: Array<{ price: number; price_type: string }> | null;
};

// цена под выбранный тип цены, иначе первая, иначе 0
export function priceFor(n: Nomenclature, priceTypeName?: string | null) {
  const list = n.prices || [];
  if (priceTypeName) {
    const hit = list.find((p) => p.price_type === priceTypeName);
    if (hit) return Number(hit.price) || 0;
  }
  return Number(list[0]?.price) || 0;
}


export type CartItem = {
  nomenclature: Nomenclature;
  price: number;
  quantity: number;
};


// апи ждёт массив [Create] на POST /docs_sales/
// формат подсмотрен из реального модального окна продажи
export type SalePayload = {
  priority: number;
  dated: number; // unix seconds
  operation: "Заказ";
  tax_included: boolean;
  tax_active: boolean;
  goods: Array<{
    price: number;
    quantity: number;
    unit: number | null; // id единицы (116=шт и т.п.)
    discount: number;
    sum_discounted: number; // сумма скидки, не итог
    nomenclature: number;
  }>;
  settings: Record<string, unknown>; // {} если без повторов
  loyality_card_id?: number; // не шлём если нет
  warehouse: number | null;
  contragent: number | null;
  paybox: number | null;
  organization: number | null;
  status: boolean;
  paid_rubles: number;
  paid_lt: number;
};
