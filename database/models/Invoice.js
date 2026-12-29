import mongoose from 'mongoose';

const invoiceSchema = new mongoose.Schema(
  {
    invoiceNumber: { type: String, required: true, unique: true },
    guildId: { type: String, required: true, index: true },
    tenantId: { type: String, default: null, index: true },
    providerInvoiceId: { type: String, default: null },
    planId: { type: String, required: true },
    amountMinor: { type: Number, required: true, min: 0 },
    discountMinor: { type: Number, default: 0, min: 0 },
    currency: { type: String, default: 'USD', uppercase: true },
    status: { type: String, enum: ['draft', 'open', 'paid', 'void', 'uncollectible'], default: 'open' },
    paidAt: { type: Date, default: null },
  },
  { timestamps: true }
);

export default mongoose.model('Invoice', invoiceSchema);
