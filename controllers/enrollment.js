import * as enrollmentService from '../services/enrollment.js';

// POST /students/:studentId/courses/:courseId — enroll a student in a course
export async function enroll(req, res, next) {
    try {
        const { studentId, courseId } = req.params;
        res.status(201).json(await enrollmentService.enrollStudent(studentId, courseId));
    } catch (err) {
        next(err);
    }
}

// DELETE /students/:studentId/courses/:courseId — cancel enrollment
export async function unenroll(req, res, next) {
    try {
        const { studentId, courseId } = req.params;
        res.json(await enrollmentService.unenrollStudent(studentId, courseId));
    } catch (err) {
        next(err);
    }
}

// GET /students/:studentId/courses — get all courses of a student
export async function getStudentCourses(req, res, next) {
    try {
        res.json(await enrollmentService.getStudentCourses(req.params.studentId));
    } catch (err) {
        next(err);
    }
}

// GET /courses/:courseId/students — get all students in a course
export async function getCourseStudents(req, res, next) {
    try {
        res.json(await enrollmentService.getCourseStudents(req.params.courseId));
    } catch (err) {
        next(err);
    }
}
