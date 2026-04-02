import { getFallbackModels } from "@/lib/mock-data";
import { ModelCard } from "./model-card";

export function ModelGrid() {
  const models = getFallbackModels();

  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      {models.map((model) => (
        <ModelCard key={model.modelId} model={model} />
      ))}
    </div>
  );
}
