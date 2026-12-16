import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import chalk from 'chalk';
import coursesRouter from './routes/courses.js';
import studentsRouter from './routes/students.js';
import checkAuthKey from './middleware/auth.js';
import { printCoursesToConsole } from './data/courses.js';
import { notFoundHandler, errorHandler } from './utils/response.js';

// Fail fast: without AUTH_KEY every request sending "auth-key: undefined" would pass
if (!process.env.AUTH_KEY) {
    console.error('FATAL: AUTH_KEY is not set in .env — refusing to start.');
    process.exit(1);
}
const app = express();
const port = process.env.PORT || 3000;
app.use(cors());         // מאשר לדפדפן (ל-React) לשלוח בקשות לשרת
// Middleware: Parse incoming JSON request bodies
app.use(express.json());

// Route: General server info (public, no authentication required)
app.get('/', (req, res) => {
    res.json({
        status: 'running',
        description: 'Server managing courses and students. Supports /courses, /students'
    });
});

// Connect routers — authentication applied on every protected route
app.use('/courses', checkAuthKey, coursesRouter);
app.use('/students', checkAuthKey, studentsRouter);

// 404 handler — catches any request that doesn't match a defined route
app.use(notFoundHandler);

// Global error handler — AppError keeps its own status; anything else becomes 500
app.use(errorHandler);

// Start the server
app.listen(port, () => {
    console.log(chalk.yellow(`Server is running at http://localhost:${port}/`));
    printCoursesToConsole().catch(err => console.error('Failed to print courses:', err.message));
});



