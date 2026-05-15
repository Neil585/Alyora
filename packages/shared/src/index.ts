export const scoreDimensions = [
  'mood',
  'stress',
  'energy',
  'sleep',
  'social',
  'selfConfidence',
] as const;

export type ScoreDimension = (typeof scoreDimensions)[number];

export type ApiEnvelope<T> = {
  data: T;
  meta?: Record<string, unknown>;
};

export type ApiError = {
  error: {
    code: string;
    message: string;
    details?: Record<string, unknown>;
  };
};
