"use client";

import { ConfigProvider } from "antd";
import ruRU from "antd/locale/ru_RU";

// антд под наши css-переменные не натянуть полностью — задаём базовый primary
export default function AntdProvider({ children }: { children: React.ReactNode }) {
  return (
    <ConfigProvider
      locale={ruRU}
      theme={{
        token: {
          colorPrimary: "#0f172a",
          borderRadius: 8,
          fontFamily: "inherit",
        },
      }}
    >
      {children}
    </ConfigProvider>
  );
}
