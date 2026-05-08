"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import OrderForm from "@/components/OrderForm";
import { useToken } from "@/hooks/useToken";

export default function OrderPage() {
  const router = useRouter();
  const { token, ready, clear } = useToken();

  // нет токена — обратно на логин
  useEffect(() => {
    if (ready && !token) router.replace("/");
  }, [ready, token, router]);

  if (!ready || !token) {
    return (
      <main className="container max-w-md py-10">
        <div className="text-sm text-slate-500">Загрузка...</div>
      </main>
    );
  }

  return (
    <main className="container max-w-md py-4">
      <OrderForm
        token={token}
        onLogout={() => {
          clear();
          router.replace("/");
        }}
      />
    </main>
  );
}
