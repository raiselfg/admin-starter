import { adminEnvSchema } from './env-schema';

/** Validated runtime environment variables. */
export const env = adminEnvSchema.parse(import.meta.env);
