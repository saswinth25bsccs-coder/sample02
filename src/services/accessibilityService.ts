import axe from 'axe-core';

/**
 * Accessibility auditing service powered by axe-core.
 */
export class AccessibilityService {
  public async runAudit(context: Document | HTMLElement = document): Promise<axe.AxeResults> {
    return axe.run(context);
  }
}
