import { Router, Request, Response } from 'express';
import { createTenant, getTenantById } from '../services/tenantService';

const router = Router();

// POST /tenant
router.post('/', async (req: Request, res: Response) => {
  try {
    const { name } = req.body;

    if (!name || typeof name !== 'string' || name.trim() === '') {
      res.status(400).json({
        success: false,
        error: 'Tenant name is required',
      });
      return;
    }

    const tenant = await createTenant(name.trim());

    res.status(201).json({
      success: true,
      data: tenant,
    });
  } catch (error) {
    console.error('Create tenant error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to create tenant',
    });
  }
});

// GET /tenant/:id
// GET /tenant/:id
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const id = req.params.id as string;
    const tenant = await getTenantById(id);

    if (!tenant) {
      res.status(404).json({
        success: false,
        error: 'Tenant not found',
      });
      return;
    }

    res.json({
      success: true,
      data: tenant,
    });
  } catch (error) {
    console.error('Get tenant error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get tenant',
    });
  }
});

export default router;