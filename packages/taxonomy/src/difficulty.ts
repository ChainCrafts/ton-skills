export const DIFFICULTY_LEVELS = ["intro", "practical", "advanced"] as const;

export type DifficultyLevel = (typeof DIFFICULTY_LEVELS)[number];
