import rateLimit from 'express-rate-limit';

export const apiLimiter = rateLimit({
    windowMs: 60 * 1000, // 1 minute
    max: 60, // Limit each IP to 60 requests per windowMs
    message: 'Too many requests from this IP, please try again after a minute',
    standardHeaders: true,
    legacyHeaders: false,
});

export const userLimiter = rateLimit({
    windowMs: 60 * 1000, // 1 minute
    max: 100, // Limit each user to 100 requests per windowMs
    message: 'Too many requests, please try again after a minute',
    standardHeaders: true,
    legacyHeaders: false,
    // Use standard IP-based limiting - will work for both authenticated and non-authenticated requests
});
