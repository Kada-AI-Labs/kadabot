export const tones = ['natural', 'concise', 'warm', 'thorough'] as const;

export interface CompanionProfile {
  name: string;
  address: string;
  tone: typeof tones[number];
  notes: string;
}

export const defaultProfile: CompanionProfile = { name: 'Kada', address: '', tone: 'natural', notes: '' };
export const profileLimits = { name: 24, address: 32, notes: 800 } as const;
