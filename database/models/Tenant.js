import mongoose from 'mongoose';

const tenantSchema = new mongoose.Schema(
  {
    tenantId: { type: String, required: true, unique: true, index: true },
    guildId: { type: String, required: true, unique: true, index: true },
    planId: { type: String, default: 'free', index: true },
    status: {
      type: String,
      default: 'active',
      enum: ['active', 'suspended', 'deactivated'],
    },
    billingCustomerRef: { type: String, default: null }, // Provider reference only — never card data
  },
  { timestamps: true }
);

export default mongoose.models.Tenant || mongoose.model('Tenant', tenantSchema);
