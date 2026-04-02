import { request } from "./api";

export async function initGuestSession() {
  return request("/sessions/init", { sessionId: "guest-session", guestToken: "guest-token" });
}
