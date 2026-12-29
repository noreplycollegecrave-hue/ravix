// ============================================================
// RAVIX SaaS — Provider-Independent Payment Adapter
// ============================================================

export class PaymentProvider {
  constructor(name = 'base') {
    this.name = name;
  }

  isConfigured() {
    return false;
  }

  async createCheckoutSession() {
    const err = new Error('Payment provider is not configured. Live payments are disabled.');
    err.code = 'PAYMENTS_DISABLED';
    throw err;
  }

  async createCustomerPortalSession() {
    const err = new Error('Customer billing portal is not configured.');
    err.code = 'PAYMENTS_DISABLED';
    throw err;
  }
}

export class DisabledPaymentProvider extends PaymentProvider {
  constructor() {
    super('disabled');
  }
}

export function getPaymentProvider() {
  // Concrete Stripe/other provider adapter activates only when PAYMENT_PROVIDER & keys are verified
  return new DisabledPaymentProvider();
}
