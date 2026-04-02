import { request } from "./api";
import { getFallbackTemplates } from "@/lib/mock-data";

export async function loadPromptTemplates() {
  return request("/prompts/templates", { templates: getFallbackTemplates() });
}
