import dotenv from 'dotenv';
import { SignOptions } from 'jsonwebtoken';

dotenv.config();

if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET is missing in environment variables');
}

const requiredEnvVars = ['JWT_SECRET', 'DATABASE_URL'];

for (const envVar of requiredEnvVars) {
    if (!process.env[envVar]) {
        throw new Error(`❌ Missing required environment variable: ${envVar}`);
    }
}

export const config = {
    jwt: {
        secret: process.env.JWT_SECRET,
        expiresIn: (process.env.JWT_EXPIRES_IN || '1d') as SignOptions['expiresIn'],
    },
    database: {
        uri: process.env.DATABASE_URL,
    },
    server: {
        port: process.env.PORT || 3000
    },

}