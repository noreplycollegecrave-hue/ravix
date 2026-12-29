// ============================================================
// RAVIX Arena — Trade Validation Engine (Pure Logic)
// ============================================================

export function validateTradeOffer({ senderId, recipientId, senderItems = [], recipientItems = [], senderInventory = [], recipientInventory = [] }) {
  if (!senderId || !recipientId) {
    return { valid: false, error: 'Both trade participants must be specified.' };
  }
  if (senderId === recipientId) {
    return { valid: false, error: 'You cannot trade with yourself.' };
  }
  if (senderItems.length === 0 && recipientItems.length === 0) {
    return { valid: false, error: 'A trade must include at least one item.' };
  }

  const checkOwnership = (offered, inv, label) => {
    for (const item of offered) {
      if (!Number.isInteger(item.quantity) || item.quantity <= 0) {
        return `${label} item quantity must be a positive whole number.`;
      }
      const owned = inv.find((i) => i.itemId === item.itemId);
      if (!owned || owned.quantity < item.quantity) {
        return `${label} does not own enough of "${item.itemId}".`;
      }
    }
    return null;
  };

  const err1 = checkOwnership(senderItems, senderInventory, 'Sender');
  if (err1) return { valid: false, error: err1 };

  const err2 = checkOwnership(recipientItems, recipientInventory, 'Recipient');
  if (err2) return { valid: false, error: err2 };

  return { valid: true };
}

export function canCompleteTrade(trade, now = Date.now()) {
  if (!trade || trade.status !== 'pending') {
    return { allowed: false, reason: 'This trade is no longer pending.' };
  }
  if (trade.expiresAt && new Date(trade.expiresAt).getTime() <= now) {
    return { allowed: false, reason: 'This trade has expired.' };
  }
  if (!trade.senderAccepted || !trade.recipientAccepted) {
    return { allowed: false, reason: 'Both players must explicitly accept before completing the trade.' };
  }
  return { allowed: true };
}
