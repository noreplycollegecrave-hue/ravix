// ============================================================
// RAVIX — API Logger (Reuses Pino Logger)
// ============================================================

import { createChildLogger } from '../../bot/utils/logger.js';

export default createChildLogger({ service: 'ravix-api' });
