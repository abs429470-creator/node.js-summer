import * as studentsService from '../services/students.js';

// GET /students — get all students
export async function getAll(req, res, next) {
    try {
        res.json(await studentsService.getAllStudents());
    } catch (err) {
        next(err);
    }
}

// GET /students/:id — get a single student
export async function getOne(req, res, next) {
    try {
        res.json(await studentsService.getStudent(req.params.id));
    } catch (err) {
        next(err);
    }
}

// POST /students — create a new student
export async function create(req, res, next) {
    try {
        res.status(201).json(await studentsService.createStudent(req.body));
    } catch (err) {
        next(err);
    }
}

// PUT /students/:id — full replacement of a student
export async function update(req, res, next) {
    try {
        res.json(await studentsService.updateStudent(req.params.id, req.body));
    } catch (err) {
        next(err);
    }
}

// PATCH /students/:id — partial update of a student
export async function patch(req, res, next) {
    try {
        res.json(await studentsService.patchStudent(req.params.id, req.body));
    } catch (err) {
        next(err);
    }
}

// DELETE /students/:id — delete a student
export async function remove(req, res, next) {
    try {
        res.json(await studentsService.deleteStudent(req.params.id));
    } catch (err) {
        next(err);
    }
}
