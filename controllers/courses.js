import * as coursesService from '../services/courses.js';

// GET /courses — get all courses
export async function getAll(req, res, next) {
    try {
        res.json(await coursesService.getAllCourses());
    } catch (err) {
        next(err);
    }
}

// GET /courses/:id — get a single course
export async function getOne(req, res, next) {
    try {
        res.json(await coursesService.getCourse(req.params.id));
    } catch (err) {
        next(err);
    }
}

// POST /courses — create a new course
export async function create(req, res, next) {
    try {
        res.status(201).json(await coursesService.createCourse(req.body));
    } catch (err) {
        next(err);
    }
}

// PUT /courses/:id — full replacement of a course
export async function update(req, res, next) {
    try {
        res.json(await coursesService.updateCourse(req.params.id, req.body));
    } catch (err) {
        next(err);
    }
}

// PATCH /courses/:id — partial update of a course
export async function patch(req, res, next) {
    try {
        res.json(await coursesService.patchCourse(req.params.id, req.body));
    } catch (err) {
        next(err);
    }
}

// DELETE /courses/:id — delete a course
export async function remove(req, res, next) {
    try {
        res.json(await coursesService.deleteCourse(req.params.id));
    } catch (err) {
        next(err);
    }
}
