// שגיאה עסקית עם קוד HTTP מובנה.
// מחליפה את בדיקות ה-includes השבריריות שהיו בקונטרולרים:
// במקום לנחש את הסטטוס לפי ניסוח ההודעה, הסטטוס נקבע כאן, במקום בו השגיאה נוצרת.
export class AppError extends Error {
    constructor(status, message, details = {}) {
        super(message);
        this.name = 'AppError';
        this.status = status;
        this.details = details;
    }
}
