import { SelectHTMLAttributes } from "react";
import { getFallbackModels } from "@/lib/mock-data";

type ModelSelectorProps = SelectHTMLAttributes<HTMLSelectElement>;

export function ModelSelector(props: ModelSelectorProps) {
  const models = getFallbackModels();

  return (
    <select className="pf-select" {...props}>
      {models.map((model) => (
        <option key={model.modelId} value={model.modelId}>
          {model.name}
        </option>
      ))}
    </select>
  );
}
