import { Router } from 'express';
import { requireAuth } from '../middlewares/auth.middleware.js';
import { search } from '../controllers/users.controller.js';

const router = Router();

router.use(requireAuth);
router.get('/search', search);

export default router;
