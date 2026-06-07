import mongoose from 'mongoose';

const aiHistorySchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  section: {
    type: String,
    required: true
  },
  originalText: {
    type: String,
    required: true
  },
  suggestedText: {
    type: String,
    required: true
  }
}, {
  timestamps: true
});

const AIHistory = mongoose.models.AIHistory || mongoose.model('AIHistory', aiHistorySchema);
export default AIHistory;
