import { Router } from 'express';
import { search, details, route } from '../controllers/stopController.js';

const router = Router();
router.get('/search', search);
router.get('/route', route);
router.get('/:id', details);
export default router;
