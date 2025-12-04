import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import dotenv from 'dotenv';
import swaggerUi from 'swagger-ui-express';
import { specs } from './config/swagger';
import { apiLimiter } from './middleware/rate-limit';
import { auditLog } from './middleware/audit-log';
import authRoutes from './routes/auth.routes';
import accountRoutes from './routes/account.routes';
import transactionRoutes from './routes/transaction.routes';
import scoreRoutes from './routes/score.routes';

dotenv.config();
import './config/env'; // Trigger env validation

const app = express();

app.use(express.json());
app.use(cors());
app.use(helmet());
app.use(morgan('dev'));

// Rate Limiting
app.use('/api', apiLimiter);

// Swagger Docs
app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(specs));

// Routes
import profileRoutes from './routes/profile.routes';

// ...

import { authenticate } from './middleware/auth.middleware';

app.use('/api/auth', authRoutes);
app.use('/api/accounts', accountRoutes);
app.use('/api/transactions', transactionRoutes);
import bankRoutes from './routes/bank.routes';
import partnerRoutes from './routes/partner.routes';
import { BankService } from './services/bank.service';

// ...

import { userLimiter } from './middleware/rate-limit';

app.use('/api/auth', authRoutes);
app.use('/api/accounts', authenticate, userLimiter, accountRoutes);
app.use('/api/transactions', authenticate, userLimiter, auditLog('TRANSACTION_OP'), transactionRoutes);
app.use('/api/profile', authenticate, userLimiter, auditLog('PROFILE_UPDATE'), profileRoutes);
app.use('/api/bank', authenticate, userLimiter, bankRoutes);
app.use('/api/partner', partnerRoutes); // Partner has its own auth
// Apply Audit Log specifically to score routes
app.use('/api/score', authenticate, userLimiter, auditLog('ACCESS_SCORE'), scoreRoutes);

app.get('/', (req, res) => {
    res.send('Credit Scoring Engine API is running');
});

app.get('/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Start Cron Simulation
const bankService = new BankService();
bankService.startCronSimulation();

const PORT = process.env.PORT || 3001;

if (require.main === module) {
    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
    });
}

export default app;
