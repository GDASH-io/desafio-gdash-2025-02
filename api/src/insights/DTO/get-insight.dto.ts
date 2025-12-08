export interface Part {
  text: string;
}

export interface Content {
  role: 'model';
  parts: Part[];
}

export interface Candidate {
  content: Content;
  finishReason: string;
  index: number;
}

export class GetInsightDto {
  candidates: Candidate[];
  usageMetadata?: any;
  promptFeedback?: any;
}
