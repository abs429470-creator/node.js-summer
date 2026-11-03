import { readStudents, writeStudents } from '../data/students.js';
import { readCourses } from '../data/courses.js';
import { AppError } from './errors.js';

// Enrolls a student in a course. Validates that both exist and the student is not already enrolled.
export async function enrollStudent(studentId, courseId) {
    const students = await readStudents();
    const student = students.find(s => s.id === studentId);
    if (!student) throw new AppError(404, 'Student not found', { studentId });

    const courses = await readCourses();
    const course = courses.find(c => c.id === courseId);
    if (!course) throw new AppError(404, 'Course not found', { courseId });

    // Business rule: prevent duplicate enrollment
    if (student.courses.includes(courseId)) {
        throw new AppError(409, 'Student is already enrolled in this course', { studentId, courseId });
    }

    student.courses.push(courseId);
    await writeStudents(students);
    return { studentId, courseId, courseName: course.name, studentName: student.fullName };
}

// Unenrolls a student from a course
export async function unenrollStudent(studentId, courseId) {
    const students = await readStudents();
    const student = students.find(s => s.id === studentId);
    if (!student) throw new AppError(404, 'Student not found', { studentId });

    const courses = await readCourses();
    const course = courses.find(c => c.id === courseId);
    if (!course) throw new AppError(404, 'Course not found', { courseId });

    const courseIndex = student.courses.indexOf(courseId);
    if (courseIndex === -1) {
        throw new AppError(409, 'Student is not enrolled in this course', { studentId, courseId });
    }

    student.courses.splice(courseIndex, 1);
    await writeStudents(students);
    return { studentId, courseId, courseName: course.name };
}

// Returns all courses a student is enrolled in
export async function getStudentCourses(studentId) {
    const students = await readStudents();
    const student = students.find(s => s.id === studentId);
    if (!student) throw new AppError(404, 'Student not found', { studentId });

    const courses = await readCourses();
    return courses.filter(c => student.courses.includes(c.id));
}

// Returns all students enrolled in a specific course
export async function getCourseStudents(courseId) {
    const courses = await readCourses();
    const course = courses.find(c => c.id === courseId);
    if (!course) throw new AppError(404, 'Course not found', { courseId });

    const students = await readStudents();
    return students.filter(s => s.courses.includes(courseId));
}
