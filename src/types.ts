export interface LibraryDocument {
  id: string;
  name: string;
  type: "pdf" | "ppt" | "doc" | "txt";
  contentBase64?: string;
  extractedText: string;
  size: string;
  pagesCount: number;
  uploadedAt: string;
}

export interface QuestionBox {
  id: string;
  text: string;
  box: number[]; // [top, left, height, width] percentage
  subject: string;
}

export interface ReasoningStep {
  step: string;
  desc: string;
}

export interface SolveResult {
  sourceDocument: string;
  sourcePage?: string;
  sourceQuote: string;
  difficulty: string;
  thinkingTrace?: string[];
  pitfalls?: string;
  recommends: string[];
  reasoningSteps: ReasoningStep[];
  finalAnswer: string;
}
