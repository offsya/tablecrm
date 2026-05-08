"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToken } from "@/hooks/useToken";

export default function LoginPage() {
  const router = useRouter();
  const { token, ready, save } = useToken();
  const [value, setValue] = useState("");

  // если токен уже есть — сразу на форму
  useEffect(() => {
    if (ready && token) router.replace("/order");
  }, [ready, token, router]);

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const t = value.trim();
    if (!t) return;
    save(t);
    router.replace("/order");
  };

  return (
    <main className="container max-w-md py-10">
      <Card>
        <CardHeader>
          <CardTitle>Авторизация</CardTitle>
          <CardDescription>Введите токен кассы TableCRM</CardDescription>
        </CardHeader>

        <CardContent>
          <form onSubmit={onSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="token">Токен</Label>
              <Input
                id="token"
                placeholder="af18746164..."
                autoComplete="off"
                value={value}
                onChange={(e) => setValue(e.target.value)}
              />
            </div>

            <Button type="submit" className="w-full" disabled={!value.trim()}>
              Войти
            </Button>
          </form>
        </CardContent>
      </Card>
    </main>
  );
}
