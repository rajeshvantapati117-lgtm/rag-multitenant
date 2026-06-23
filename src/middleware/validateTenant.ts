import { Request, Response, NextFunction } from 'express';
import { getTenantById } from '../services/tenantService';

export async function validateTenant(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const tenantId = req.params.tenantId as string;

    if (!tenantId) {
      res.status(400).json({
        success: false,
        error: 'Tenant ID is required',
      });
      return;
    }

    const tenant = await getTenantById(tenantId);

    if (!tenant) {
      res.status(404).json({
        success: false,
        error: 'Tenant not found',
      });
      return;
    }

    res.locals.tenant = tenant;
    next();
  } catch (error) {
    console.error('Validate tenant error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error',
    });
  }
}