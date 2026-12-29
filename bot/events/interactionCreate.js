// ============================================================
// RAVIX — Interaction Create Event
// ============================================================

import { routeInteraction } from '../core/interactionHandler.js';

export default {
  name: 'interactionCreate',
  async execute(interaction, client) {
    await routeInteraction(interaction, client);
  },
};
