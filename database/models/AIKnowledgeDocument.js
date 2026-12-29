import mongoose from 'mongoose';

const aiKnowledgeDocumentSchema = new mongoose.Schema(
  {
    guildId: { type: String, required: true, index: true },
    slug: { type: String, required: true, maxlength: 80 },
    title: { type: String, required: true, maxlength: 140 },
    category: {
      type: String,
      default: 'faq',
      enum: ['rules', 'faq', 'guide', 'gaming', 'support', 'custom'],
    },
    content: { type: String, required: true, maxlength: 8000 },
    approved: { type: Boolean, default: true },
    version: { type: Number, default: 1 },
    updatedBy: { type: String, default: null },
  },
  { timestamps: true }
);

aiKnowledgeDocumentSchema.index({ guildId: 1, slug: 1 }, { unique: true });

export default mongoose.models.AIKnowledgeDocument ||
  mongoose.model('AIKnowledgeDocument', aiKnowledgeDocumentSchema);
