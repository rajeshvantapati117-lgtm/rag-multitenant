import { Router, Request, Response } from 'express';
import multer from 'multer';
import { validateTenant } from '../middleware/validateTenant';
import {
  uploadDocument,
  getDocumentsByTenant,
  deleteDocument,
} from '../services/documentService';

const router = Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf') {
      cb(null, true);
    } else {
      cb(new Error('Only PDF files are allowed'));
    }
  },
});

// POST /tenant/:tenantId/documents
router.post(
  '/:tenantId/documents',
  validateTenant,
  upload.single('file'),
  async (req: Request, res: Response) => {
    try {
      const tenantId = req.params.tenantId as string;

      if (!req.file) {
        res.status(400).json({
          success: false,
          error: 'PDF file is required',
        });
        return;
      }

      const document = await uploadDocument(
        tenantId,
        req.file.originalname,
        req.file.buffer,
        req.file.size
      );

      res.status(201).json({
        success: true,
        data: document,
        message: 'Document uploaded and processing started',
      });
    } catch (error) {
      console.error('Upload error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to upload document',
      });
    }
  }
);

// GET /tenant/:tenantId/documents
router.get(
  '/:tenantId/documents',
  validateTenant,
  async (req: Request, res: Response) => {
    try {
      const tenantId = req.params.tenantId as string;
      const documents = await getDocumentsByTenant(tenantId);
      res.json({
        success: true,
        data: documents,
        count: documents.length,
      });
    } catch (error) {
      console.error('Get documents error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to get documents',
      });
    }
  }
);

// DELETE /tenant/:tenantId/documents/:documentId
router.delete(
  '/:tenantId/documents/:documentId',
  validateTenant,
  async (req: Request, res: Response) => {
    try {
      const tenantId = req.params.tenantId as string;
      const documentId = req.params.documentId as string;

      const deleted = await deleteDocument(documentId, tenantId);

      if (!deleted) {
        res.status(404).json({
          success: false,
          error: 'Document not found',
        });
        return;
      }

      res.json({
        success: true,
        message: 'Document deleted successfully',
      });
    } catch (error) {
      console.error('Delete error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to delete document',
      });
    }
  }
);

export default router;