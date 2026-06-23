import { Router, Request, Response } from 'express';
import { validateTenant } from '../middleware/validateTenant';
import { guardrailsMiddleware } from '../middleware/guardrails';
import { processQuery } from '../services/queryService';

const router = Router();

// POST /tenant/:tenantId/query
router.post(
  '/:tenantId/query',
  validateTenant,
  guardrailsMiddleware,
  async (req: Request, res: Response) => {
    try {
      const tenantId = req.params.tenantId as string;
      const { question } = req.body;

      if (!question || typeof question !== 'string') {
        res.status(400).json({
          success: false,
          error: 'Question is required',
        });
        return;
      }

      const result = await processQuery(tenantId, question);

      res.json({
        success: true,
        data: result,
      });
    } catch (error) {
      console.error('Query error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to process query',
      });
    }
  }
);

export default router;