import { AppError } from '../services/errors.js';

// Client-side (4xx) errors raised by middleware — body-parser / raw-body / express.
// Fixed messages keyed by error type; the raw err.message is never forwarded,
// because it may echo the request body or library internals back to the client.
const TYPE_MESSAGES = {
    'entity.parse.failed':  'Invalid JSON in request body',
    'entity.too.large':     'Request body is too large',
    'charset.unsupported':  'Unsupported character encoding',
    'encoding.unsupported': 'Unsupported content encoding',
    'request.size.invalid': 'Request body does not match Content-Length',
    'request.aborted':      'Request was aborted before the body was complete',
};

// Fallback per status — the standard HTTP phrase, still free of internal details.
const STATUS_MESSAGES = {
    400: 'Bad Request',
    406: 'Not Acceptable',
    413: 'Request body is too large',
    415: 'Unsupported media type',
};

// שולח תשובת שגיאה אחידה. הלקוח רואה רק מה שמותר לו לראות.
export function sendError(res, status, message, details = {}) {
    // Never touch a response that has already started — Node throws ERR_HTTP_HEADERS_SENT
    if (res.headersSent) {
        return;
    }
    res.status(status).json({ error: message, ...details });
}

// 404 — בקשה שלא התאימה לאף route
export function notFoundHandler(req, res) {
    sendError(res, 404, 'Not Found', { path: `${req.method} ${req.originalUrl}` });
}

// טיפול גלובלי בשגיאות.
// AppError → הסטטוס שלה; כל שגיאה אחרת → 500 בלי פרטים פנימיים.
// חובה 4 ארגומנטים, אחרת Express לא מזהה את זה כ-error handler.
export function errorHandler(err, req, res, next) {
    // If the response is already on its way out, the only safe move is to let Express close it
    if (res.headersSent) {
        return next(err);
    }
    if (err instanceof AppError) {
        return sendError(res, err.status, err.message, err.details);
    }
    // External 4xx (e.g. malformed JSON from body-parser) — own message, never err.message
    if (err.status >= 400 && err.status < 500) {
        const message = TYPE_MESSAGES[err.type] ?? STATUS_MESSAGES[err.status] ?? 'Bad Request';
        return sendError(res, err.status, message);
    }
    console.error(err);
    sendError(res, 500, 'Internal Server Error');
}
