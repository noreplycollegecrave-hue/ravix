// ============================================================
// RAVIX — Discord Client Error Event
// ============================================================

import logger from '../utils/logger.js';

export default {
  name: 'error',
  async execute(error) {
    logger.error(
      { err: error?.message ?? String(error), code: error?.code },
      'Discord client error'
    );
  },
};
