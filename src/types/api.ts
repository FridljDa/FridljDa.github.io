export interface ChatMessage {
  role: 'user' | 'ai';
  content: string;
}

export interface ChatRequest {
  messages: ChatMessage[];
}

export interface GeminiQuota {
  /** Estimated questions left today */
  remaining: number;
  /** No question can be asked for the rest of the day */
  exhausted: boolean;
  /** ISO timestamp of the next daily reset */
  resetsAt: string;
}
