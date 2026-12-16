import { readCourses, writeCourses } from '../data/courses.js';
import { readStudents, writeStudents } from '../data/students.js';
import { AppError } from './errors.js';
import { has, requireString } from './validation.js';

// השדות המותרים בעדכון קורס — מונע "שמירה שקטה" של שדות עם שגיאת כתיב
const ALLOWED_FIELDS = new Set(['name', 'description']);

// דוחה שדות שאינם קיימים במודל (למשל { nmae: 'x' } לא יישמר בשקט)
function rejectUnknownFields(updates) {
    const unknown = Object.keys(updates).filter(key => !ALLOWED_FIELDS.has(key));
    if (unknown.length > 0) {
        throw new AppError(400, `Unknown field(s): ${unknown.join(', ')}`, { unknownFields: unknown });
    }
}

// Returns all courses
export function getAllCourses() {
    return readCourses();
}

// Returns a single course by ID, or throws 404
export async function getCourse(id) {
    const courses = await readCourses();
    const course = courses.find(c => c.id === id);
    if (!course) throw new AppError(404, 'Course not found', { id });
    return course;
}

// Creates a new course. `name` is required. Auto-generates the lowest available ID.
export async function createCourse(payload) {
    // A request without Content-Type: application/json arrives with body === undefined.
    // That is a client input error (400), not a server bug (500).
    if (payload === undefined || payload === null) {
        throw new AppError(400, 'Request body is required');
    }
    const name = requireString(payload.name, 'name');
    const description = has(payload, 'description') ? requireString(payload.description, 'description') : '';

    const courses = await readCourses();

    const existingIds = new Set(courses.map(c => Number(c.id)));
    let newId = 1;
    while (existingIds.has(newId)) newId++;

    const course = { id: String(newId), name, description };

    courses.push(course);
    await writeCourses(courses);
    return course;
}

// Fully replaces an existing course (PUT). Every field is required — PUT means full replacement.
export async function updateCourse(id, payload) {
    const courses = await readCourses();
    const course = courses.find(c => c.id === id);
    if (!course) throw new AppError(404, 'Course not found', { id });

    if (payload === undefined || payload === null) {
        throw new AppError(400, 'Request body is required');
    }
    const name = requireString(payload.name, 'name');
    const description = requireString(payload.description, 'description');

    course.name = name;
    course.description = description;
    await writeCourses(courses);
    return course;
}

// Partially updates a course (PATCH) — only fields that were sent get updated
export async function patchCourse(id, updates) {
    const courses = await readCourses();
    const course = courses.find(c => c.id === id);
    if (!course) throw new AppError(404, 'Course not found', { id });

    // No body (missing Content-Type) → Object.keys(undefined) would throw TypeError → 500
    if (updates === undefined || updates === null) {
        throw new AppError(400, 'Request body is required');
    }

    rejectUnknownFields(updates);

    if (has(updates, 'name')) {
        course.name = requireString(updates.name, 'name');
    }
    if (has(updates, 'description')) {
        course.description = requireString(updates.description, 'description');
    }

    await writeCourses(courses);
    return course;
}

// Deletes a course and removes it from all enrolled students' course lists
export async function deleteCourse(id) {
    const courses = await readCourses();
    const index = courses.findIndex(c => c.id === id);
    if (index === -1) throw new AppError(404, 'Course not found', { id });

    const deleted = courses.splice(index, 1)[0];
    await writeCourses(courses);

    // Clean up orphaned references — remove the course ID from all enrolled students
    const students = await readStudents();
    students.forEach(s => {
        s.courses = s.courses.filter(courseId => courseId !== id);
    });
    await writeStudents(students);

    return deleted;
}
