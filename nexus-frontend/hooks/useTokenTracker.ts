import { useApp } from "@/components/app-provider";

export function useTokenTracker() {
  const { actions } = useApp();

  return actions.track;
}
