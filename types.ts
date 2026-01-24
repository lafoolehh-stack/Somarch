export interface ArchiveResponse {
  markdown: string;
  groundingSources: Array<{
    title: string;
    url: string;
  }>;
  quotes: string[];
}

export interface LoadingState {
  status: 'idle' | 'thinking' | 'searching' | 'writing' | 'verifying' | 'complete' | 'error';
  message?: string;
}

export type Language = 'Somali' | 'English' | 'Arabic';

export const EXAMPLE_PROMPTS = [
  "Aden Adde",
  "Hormuud Telecom",
  "Sayid Mohamed Abdullah Hassan",
  "Dahabshiil Bank",
  "Gaarriye"
];