import type { AppAuthState } from "./types";

export const defaultAuthState: AppAuthState = {
  user: null,
  isGuest: true,
  sessionId: null,
  accessToken: null,
  theme: "warm",
};
