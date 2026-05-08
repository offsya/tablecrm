# TableCRM — мобильная форма заказа

Тестовое для tablecrm.com. Мобильный webapp для оформления продажи.

## Стек

- Next.js 14 (App Router, SSR)
- TypeScript
- Tailwind + shadcn/ui (минимальный набор скопирован руками)
- Ant Design — там, где shadcn пришлось бы пилить с нуля (AutoComplete, Select, InputNumber)

> В задании указан `next/ssr/vite` — это противоречие, Vite и Next несовместимы как раннеры.
> Раз требовался SSR, выбрал Next. Если нужен именно Vite — переехать просто, форма
> на чистом React, всё клиентское.

## Запуск

```bash
npm install
cp .env.example .env.local   # при необходимости
npm run dev
```

Открыть http://localhost:3000

## Как пользоваться

1. На главной ввести токен кассы (сохраняется в localStorage).
2. Откроется форма заказа: телефон клиента → автопоиск, справочники подгружаются сразу.
3. Добавить товары через поиск, поправить цену/кол-во.
4. «Создать» — черновик (`status: false`), «Создать и провести» — `status: true`.

## Структура

```
src/
  app/
    layout.tsx
    page.tsx            — экран токена
    order/page.tsx      — форма заказа
    globals.css
  components/
    OrderForm.tsx
    ClientSearch.tsx
    ProductPicker.tsx
    AntdProvider.tsx
    ui/                 — shadcn (button/input/label/card)
  hooks/
    useToken.ts
    useDebounce.ts
  lib/
    api.ts              — обёртка над апи tablecrm
    types.ts
    utils.ts
```

## Замечания

- Токен везде в query-параметре — таково АПИ.
- Ответы апи приходят то массивом, то `{result: [...]}` — нормализуем в `unwrap`.
- Антд транспилится (см. `next.config.mjs`), иначе ругань на ssr.
