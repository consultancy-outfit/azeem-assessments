import { useApp } from "@/components/app-provider";

export function useSession() {
  return useApp().auth;
}
