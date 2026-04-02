export type PromptState = {
  currentStep: number;
  generatedPrompt: string;
};

export const defaultPromptState: PromptState = {
  currentStep: 0,
  generatedPrompt: "",
};
