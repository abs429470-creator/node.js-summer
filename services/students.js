import { readStudents, writeStudents } from '../data/students.js';
import { AppError } from './errors.js';
import { has, requireString } from './validation.js';

// השדות המותרים בעדכון סטודנט
const ALLOWED_FIELDS = new Set(['fullName', 'birthDate', 'id']);

// דוחה שדות שאינם קיימים במודל
function rejectUnknownFields(updates) {
    const unknown = Object.keys(updates).filter(key => !ALLOWED_FIELDS.has(key));
    if (unknown.length > 0) {
        throw new AppError(400, `Unknown field(s): ${unknown.join(', ')}`, { unknownFields: unknown });
    }
}

// Validates an Israeli ID number using the check-digit algorithm
export function isValidIsraeliId(id) {
    // An empty / whitespace-only string would pad to "000000000" and wrongly pass
    if (typeof id !== 'string' || id.trim() === '') return false;
    const digits = String(id).padStart(9, '0').split('').map(Number);
    let sum = 0;
    for (let i = 0; i < 9; i++) {
        let val = digits[i] * ((i % 2) + 1);
        if (val > 9) val = Math.floor(val / 10) + (val % 10);
        sum += val;
    }
    return sum % 10 === 0;
}

// מחזיר את ה-ID אם הוא תקין, אחרת זורק 400
function requireIsraeliId(value) {
    if (typeof value !== 'string' || !isValidIsraeliId(value)) {
        throw new AppError(400, 'Invalid Israeli ID number', { field: 'id' });
    }
    return value;
}

// Returns all students
export function getAllStudents() {
    return readStudents();
}

// Returns a single student by ID, or throws 404
export async function getStudent(id) {
    const students = await readStudents();
    const student = students.find(s => s.id === id);
    if (!student) throw new AppError(404, 'Student not found', { id });
    return student;
}

// Creates a new student. fullName, birthDate, and id are all required. ID must be a valid and unique Israeli ID number.
export async function createStudent(payload) {
    // Same as createCourse: no body (missing Content-Type) is a client error, not a 500
    if (payload === undefined || payload === null) {
        throw new AppError(400, 'Request body is required');
    }
    const fullName = requireString(payload.fullName, 'fullName');
    const birthDate = requireString(payload.birthDate, 'birthDate');
    const id = requireIsraeliId(payload.id);

    const students = await readStudents();
    if (students.some(s => s.id === id)) {
        throw new AppError(409, 'Student ID already exists', { id });
    }

    const student = { id, fullName, birthDate, courses: [] };
    students.push(student);
    await writeStudents(students);
    return student;
}

// Fully replaces an existing student (PUT). All fields are required.
export async function updateStudent(currentId, payload) {
    const students = await readStudents();
    const student = students.find(s => s.id === currentId);
    if (!student) throw new AppError(404, 'Student not found', { id: currentId });

    const fullName = requireString(payload.fullName, 'fullName');
    const birthDate = requireString(payload.birthDate, 'birthDate');
    const newId = requireIsraeliId(payload.id);

    if (newId !== currentId && students.some(s => s.id === newId)) {
        throw new AppError(409, 'Student ID already exists', { id: newId });
    }

    student.id = newId;
    student.fullName = fullName;
    student.birthDate = birthDate;
    await writeStudents(students);
    return student;
}

// Partially updates a student (PATCH) — only fields that were sent get updated
export async function patchStudent(id, updates) {
    const students = await readStudents();
    const student = students.find(s => s.id === id);
    if (!student) throw new AppError(404, 'Student not found', { id });

    // No body (missing Content-Type) → Object.keys(undefined) would throw TypeError → 500
    if (updates === undefined || updates === null) {
        throw new AppError(400, 'Request body is required');
    }

    rejectUnknownFields(updates);

    if (has(updates, 'fullName')) {
        student.fullName = requireString(updates.fullName, 'fullName');
    }
    if (has(updates, 'birthDate')) {
        student.birthDate = requireString(updates.birthDate, 'birthDate');
    }
    if (has(updates, 'id')) {
        const newId = requireIsraeliId(updates.id);
        if (newId !== id && students.some(s => s.id === newId)) {
            throw new AppError(409, 'Student ID already exists', { id: newId });
        }
        student.id = newId;
    }

    await writeStudents(students);
    return student;
}

// Deletes a student by ID
export async function deleteStudent(id) {
    const students = await readStudents();
    const index = students.findIndex(s => s.id === id);
    if (index === -1) throw new AppError(404, 'Student not found', { id });
    const deleted = students.splice(index, 1)[0];
    await writeStudents(students);
    return deleted;
}
