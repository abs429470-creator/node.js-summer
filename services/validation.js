import { AppError } from './errors.js';

// בודק אם השדה נשלח בפועל (קיים ולא null)
export const has = (obj, key) => obj[key] !== undefined && obj[key] !== null;

// מחזיר את הערך אם הוא מחרוזת לא-ריקה; אחרת זורק 400.
// בדיקת typeof מונעת TypeError כאשר הלקוח שולח מספר/אובייקט במקום מחרוזת.
export function requireString(value, field) {
    if (typeof value !== 'string' || value.trim() === '') {
        throw new AppError(400, `${field} must be a non-empty string`, { field });
    }
    return value;
}
