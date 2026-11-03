import { Router } from 'express';
import * as coursesController from '../controllers/courses.js';
import * as enrollmentController from '../controllers/enrollment.js';

const router = Router();

// GET    /courses          — כל הקורסים
router.get('/',             coursesController.getAll);

// POST   /courses          — יצירת קורס
router.post('/',            coursesController.create);

// GET    /courses/:id      — קורס בודד
router.get('/:id',          coursesController.getOne);

// PUT    /courses/:id      — החלפה מלאה
router.put('/:id',          coursesController.update);

// PATCH  /courses/:id      — עדכון חלקי
router.patch('/:id',        coursesController.patch);

// DELETE /courses/:id      — מחיקת קורס
router.delete('/:id',       coursesController.remove);

// ── תלמידי קורס — משאב מקונן תחת courses ──

// GET    /courses/:courseId/students — כל הסטודנטים בקורס
router.get('/:courseId/students', enrollmentController.getCourseStudents);

export default router;
