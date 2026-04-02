"use client";

import { useNexusAI } from "@/components/app-provider";
import { Badge, Card } from "@/components/ui/primitives";

const languages = [
  "English",
  "العربية",
  "Français",
  "Deutsch",
  "Español",
  "Português",
  "中文",
  "日本語",
  "한국어",
  "हिन्दी",
  "اردو",
];

export function SettingsPage() {
  const { appLanguage, isGuest, sessionId, setAppLanguage, user } = useNexusAI();

  return (
    <div className="space-y-6">
      <Card className="space-y-4 p-6">
        <Badge>Workspace Settings</Badge>
        <h1 className="text-4xl font-semibold">Settings</h1>
        <p className="text-[var(--muted)]">
          Manage your active session, app language, and account status.
        </p>
      </Card>

      <Card className="space-y-4 p-6">
        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-2xl bg-white/80 p-4">
            <p className="text-sm text-[var(--muted)]">Account status</p>
            <p className="mt-2 text-xl font-semibold">{isGuest ? "Guest session" : user?.email}</p>
          </div>
          <div className="rounded-2xl bg-white/80 p-4">
            <p className="text-sm text-[var(--muted)]">Session ID</p>
            <p className="mt-2 break-all text-sm font-medium">{sessionId}</p>
          </div>
        </div>
        <select className="pf-select max-w-sm" value={appLanguage} onChange={(event) => setAppLanguage(event.target.value)}>
          {languages.map((language) => (
            <option key={language} value={language}>
              {language}
            </option>
          ))}
        </select>
      </Card>
    </div>
  );
}
