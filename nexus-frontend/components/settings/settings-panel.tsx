"use client";

import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useApp } from "@/components/app-provider";

export function SettingsPanel() {
  const { auth, actions } = useApp();

  return (
    <div className="space-y-6">
      <Card className="space-y-4">
        <Badge variant="accent">Preferences</Badge>
        <h1 className="text-3xl font-semibold">Personalize your workspace</h1>
        <div className="grid gap-4 md:grid-cols-2">
          <Input value={auth.user?.name ?? "Guest builder"} readOnly />
          <Input value={auth.sessionId ?? "pending"} readOnly />
        </div>
        <div className="flex flex-wrap gap-3">
          <Button variant="secondary" type="button" onClick={() => actions.setTheme("light")}>
            Set light theme
          </Button>
          <Button variant="secondary" type="button" onClick={() => actions.setTheme("warm")}>
            Set warm theme
          </Button>
        </div>
      </Card>
    </div>
  );
}
