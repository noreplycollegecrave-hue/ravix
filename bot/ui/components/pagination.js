// ============================================================
// RAVIX UI — Reusable Pagination & Confirmation Rows
// ============================================================

import { ActionRowBuilder } from 'discord.js';
import { buildCustomId } from './customId.js';
import { dangerButton, primaryButton, secondaryButton, successButton } from './buttons.js';

export function buildPaginationRow({ scope = 'page', sessionId, page = 1, totalPages = 1, disabled = false }) {
  const safeTotal = Math.max(1, Number(totalPages) || 1);
  const safePage = Math.max(1, Math.min(safeTotal, Number(page) || 1));
  const atFirst = disabled || safePage <= 1;
  const atLast = disabled || safePage >= safeTotal;

  return new ActionRowBuilder().addComponents(
    secondaryButton({ customId: buildCustomId(scope, 'first', sessionId), label: 'First', disabled: atFirst }),
    primaryButton({ customId: buildCustomId(scope, 'prev', sessionId), label: 'Previous', disabled: atFirst }),
    secondaryButton({ customId: buildCustomId(scope, 'indicator', sessionId), label: `Page ${safePage}/${safeTotal}`, disabled: true }),
    primaryButton({ customId: buildCustomId(scope, 'next', sessionId), label: 'Next', disabled: atLast }),
    secondaryButton({ customId: buildCustomId(scope, 'last', sessionId), label: 'Last', disabled: atLast })
  );
}

export function buildConfirmationRow({ actionId, confirmLabel = 'Confirm', cancelLabel = 'Cancel', disabled = false }) {
  return new ActionRowBuilder().addComponents(
    successButton({ customId: buildCustomId('confirm', 'yes', actionId), label: confirmLabel, disabled }),
    dangerButton({ customId: buildCustomId('confirm', 'no', actionId), label: cancelLabel, disabled })
  );
}
