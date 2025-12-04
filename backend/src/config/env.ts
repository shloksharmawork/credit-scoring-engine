import { z } from 'zod';
import dotenv from 'dotenv';

dotenv.config();

const envSchema = z.object({
    DATABASE_URL: z.string().min(1),
    JWT_SECRET: z.string().min(10),
    REFRESH_TOKEN_SECRET: z.string().min(10).optional(),
    AES_KEY: z.string().length(32),
    HMAC_KEY: z.string().min(32),
    ENCRYPTION_KEY: z.string().length(32),
    PORT: z.string().transform(Number).default('3001'),
    ML_SERVICE_URL: z.string().min(1).default('http://localhost:8000'),
});

const env = envSchema.parse(process.env);

export default env;
