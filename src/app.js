import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import helmet from 'helmet';
import router from "./routes/index.js";
import { notFound } from "./middlewares/notFound.js";
import { errorHandler } from "./middlewares/error.handler.js";
import { swaggerDocs } from "./config/swagger.js";
import { apiLimiter } from './middlewares/rateLimit.js';

const app = express();

// Security Middlewares
app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

// Aplicar limite global a todas las rutas de /api
app.use('/api', apiLimiter);

// Swagger Documentation 
swaggerDocs(app);

// Routes
app.use('/api', router);

// Global Error Handlers
app.use(notFound);
app.use(errorHandler);

export default app;