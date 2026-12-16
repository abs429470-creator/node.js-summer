// api-client.js — לקוח Fetch מוכן לחיבור הפרונטד לשרת ה-Node.
// העתק את הקובץ לפרויקט הפרונטד. כל בקשה מוגנת שולחת אוטומטית את ה-header `auth-key`.
//
// הערות חשובות לחיבור:
//  1. ה-auth-key אינו ה-Authorization. השרת בודק header בשם בדיוק `auth-key`.
//  2. השרת מוגדר עם cors() פתוח, ולכן בקשות מכל origin עובדות בסביבת פיתוח.
//     בפרודקשן מומלץ להגביל את ה-origin (בצד השרת: cors({ origin: '...' })).
//  3. PUT מחייב את כל השדות; PATCH מחייב רק את השדות שרוצים לשנות.
//  4. כל שגיאה מהשרת מגיעה במבנה אחיד: { error, ...פרטים } — ApiError נותן גישה נוחה.
//  5. אבטחה: AUTH_KEY בתוך באנדל הפרונטד גלוי בדפדפן. מתאים לפיתוח/שיעורי בית בלבד.
//     לפרודקשן יש להעביר את הקריאות דרך שרת ביניים או להחליף לאימות משתמש (JWT/session).

// כתובת השרת. בפרויקט Vite אפשר לשים ב-.env:
//   VITE_API_URL=http://localhost:3000   (או כתובת פרוקסי)
// כאן fallback ל-localhost.
const BASE_URL = (typeof import.meta !== 'undefined' && import.meta.env?.VITE_API_URL)
    || 'http://localhost:3000';

// מפתח האימות. בפרויקט אמיתי — להשתמש במשתנה סביבה, לא בקוד.
//   VITE_AUTH_KEY=...
const AUTH_KEY = (typeof import.meta !== 'undefined' && import.meta.env?.VITE_AUTH_KEY)
    || 'my-secret-auth-key-2027';

// שגיאת API עם סטטוס ופרטים — מאפשרת לפרונטד להציג הודעה מדויקת
export class ApiError extends Error {
    constructor(status, message, details = {}) {
        super(message);
        this.name = 'ApiError';
        this.status = status;
        this.details = details;
    }
}

// ליבת הבקשה. body אובייקט → JSON; undefined → בלי body (חשוב ל-PATCH/PUT).
async function request(path, { method = 'GET', body } = {}) {
    const headers = { 'auth-key': AUTH_KEY };
    if (body !== undefined) headers['Content-Type'] = 'application/json';

    let response;
    try {
        response = await fetch(`${BASE_URL}${path}`, {
            method,
            headers,
            body: body !== undefined ? JSON.stringify(body) : undefined,
        });
    } catch (networkErr) {
        // כשל רשת — השרת לא זמין / חסום / CORS
        throw new ApiError(0, 'Network error — server unreachable', { cause: networkErr.message });
    }

    const text = await response.text();
    const data = text ? safeParse(text) : null;

    if (!response.ok) {
        const message = data?.error || `Request failed (${response.status})`;
        const { error, ...details } = data || {};
        throw new ApiError(response.status, message, details);
    }
    return data;
}

function safeParse(text) {
    try { return JSON.parse(text); } catch { return { error: text }; }
}

// ───────────────────────── קורסים ─────────────────────────
export const courses = {
    getAll: () => request('/courses'),
    getOne: (id) => request(`/courses/${encodeURIComponent(id)}`),
    create: (data) => request('/courses', { method: 'POST', body: data }),
    // החלפה מלאה — חייב name ו-description
    replace: (id, data) => request(`/courses/${encodeURIComponent(id)}`, { method: 'PUT', body: data }),
    // עדכון חלקי — רק השדות שנשלחים (name / description)
    update: (id, data) => request(`/courses/${encodeURIComponent(id)}`, { method: 'PATCH', body: data }),
    remove: (id) => request(`/courses/${encodeURIComponent(id)}`, { method: 'DELETE' }),
    // כל הסטודנטים הרשומים לקורס
    getStudents: (courseId) => request(`/courses/${encodeURIComponent(courseId)}/students`),
};

// ───────────────────────── סטודנטים ─────────────────────────
export const students = {
    getAll: () => request('/students'),
    getOne: (id) => request(`/students/${encodeURIComponent(id)}`),
    // fullName, birthDate, id (ת.ז. ישראלית תקינה וייחודית) — חובה
    create: (data) => request('/students', { method: 'POST', body: data }),
    replace: (id, data) => request(`/students/${encodeURIComponent(id)}`, { method: 'PUT', body: data }),
    update: (id, data) => request(`/students/${encodeURIComponent(id)}`, { method: 'PATCH', body: data }),
    remove: (id) => request(`/students/${encodeURIComponent(id)}`, { method: 'DELETE' }),
    // כל הקורסים של הסטודנט
    getCourses: (studentId) => request(`/students/${encodeURIComponent(studentId)}/courses`),
};

// ───────────────────────── רישום לקורסים ─────────────────────────
export const enrollment = {
    enroll: (studentId, courseId) =>
        request(`/students/${encodeURIComponent(studentId)}/courses/${encodeURIComponent(courseId)}`, { method: 'POST' }),
    unenroll: (studentId, courseId) =>
        request(`/students/${encodeURIComponent(studentId)}/courses/${encodeURIComponent(courseId)}`, { method: 'DELETE' }),
    // כל הסטודנטים בקורס
    courseStudents: (courseId) => request(`/courses/${encodeURIComponent(courseId)}/students`),
};

// ───────────────────────── בריאות השרת ─────────────────────────
// GET / פרטי שרת כלליים — לא דורש אימות
export async function health() {
    const res = await fetch(`${BASE_URL}/`);
    return res.ok ? res.json() : { status: 'down', code: res.status };
}

export default { courses, students, enrollment, health, ApiError, BASE_URL };
