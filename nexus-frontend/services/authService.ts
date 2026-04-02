import { request } from "./api";

export async function getGuestSession() {
  return request("/auth/guest", { sessionId: "guest-session", guestToken: "guest-token" });
}

export async function loginDemo() {
  return request("/auth/login", {
    user: { id: "demo", name: "Demo Builder", email: "demo@nexusai.app", role: "user" },
    accessToken: "demo-access",
    refreshToken: "demo-refresh",
  });
}
