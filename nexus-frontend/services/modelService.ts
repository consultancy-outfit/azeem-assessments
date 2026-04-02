import { request } from "./api";
import { getFallbackModels } from "@/lib/mock-data";

export async function loadModels() {
  return request("/models", { models: getFallbackModels() });
}
