import { Router } from 'express';
import multer from 'multer';
import path from 'node:path';
import { requireAuth } from '../middlewares/auth.middleware.js';
import { env } from '../config/env.js';
import {
  listConversations,
  createDirectConversation,
  listMessages,
  markRead,
  pinConversation,
  muteConversation,
  uploadAttachment,
} from '../controllers/conversations.controller.js';

const router = Router();
router.use(requireAuth);

// Attachments: stored on local disk for now (see uploads/), swap the
// storage engine for S3/Cloudinary later without touching route logic.
const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, env.uploadDir),
  filename: (_req, file, cb) => {
    const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    cb(null, `${unique}${path.extname(file.originalname)}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
});

router.get('/', listConversations);
router.post('/', createDirectConversation);
router.get('/:id/messages', listMessages);
router.patch('/:id/read', markRead);
router.patch('/:id/pin', pinConversation);
router.patch('/:id/mute', muteConversation);
router.post('/attachments', upload.single('file'), uploadAttachment);

export default router;
