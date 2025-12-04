import { PrismaClient, User, Role } from '@prisma/client';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import { encrypt, decrypt, hashEmail } from '../utils/encryption';

const prisma = new PrismaClient();
const JWT_SECRET = process.env.JWT_SECRET || 'supersecretkey_dev_only';
const REFRESH_TOKEN_SECRET = process.env.REFRESH_TOKEN_SECRET || 'supersecret_refresh_key_dev_only';

export class AuthService {
    async register(email: string, password: string, name: string, role: Role = 'USER') {
        const emailHash = hashEmail(email);
        const existingUser = await prisma.user.findUnique({ where: { emailHash } });

        if (existingUser) {
            throw new Error('User already exists');
        }

        const passwordHash = await bcrypt.hash(password, 10);
        const encryptedEmail = encrypt(email);
        const encryptedName = encrypt(name);

        const user = await prisma.user.create({
            data: {
                email: encryptedEmail,
                emailHash,
                passwordHash,
                name: encryptedName,
                role,
                profile: {
                    create: {} // Auto-create an empty profile
                }
            },
            include: {
                profile: true
            }
        });


        return this.generateTokens(user);
    }

    async login(email: string, password: string) {
        const emailHash = hashEmail(email);
        const user = await prisma.user.findUnique({ where: { emailHash } });

        if (!user) {
            throw new Error('Invalid credentials');
        }

        const isValid = await bcrypt.compare(password, user.passwordHash);
        if (!isValid) {
            throw new Error('Invalid credentials');
        }

        return this.generateTokens(user);
    }

    async refreshToken(token: string) {
        const storedToken = await prisma.refreshToken.findUnique({
            where: { token },
            include: { user: true }
        });

        if (!storedToken || storedToken.revoked || new Date() > storedToken.expiresAt) {
            throw new Error('Invalid refresh token');
        }

        // Revoke used token (Rotation)
        await prisma.refreshToken.update({
            where: { id: storedToken.id },
            data: { revoked: true }
        });

        // Generate new tokens
        return this.generateTokens(storedToken.user);
    }

    private async generateTokens(user: User) {
        // Decrypt PII for token payload
        const decryptedEmail = decrypt(user.email);

        const accessToken = jwt.sign(
            { userId: user.id, email: decryptedEmail, role: user.role },
            JWT_SECRET,
            { expiresIn: '15m' } // Short lived access token
        );

        const refreshToken = crypto.randomBytes(40).toString('hex');
        const expiresAt = new Date();
        expiresAt.setDate(expiresAt.getDate() + 7); // 7 days

        await prisma.refreshToken.create({
            data: {
                token: refreshToken,
                userId: user.id,
                expiresAt
            }
        });

        return {
            user: { ...user, email: decryptedEmail, name: decrypt(user.name) },
            token: accessToken,
            refreshToken
        };
    }
}
