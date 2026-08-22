import mongoose from 'mongoose';

const messageSchema = new mongoose.Schema(
  {
    conversationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Conversation', required: true },
    senderId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    text: { type: String, trim: true },

    attachment: {
      url: String,
      fileName: String,
      mimeType: String,
      size: Number,
    },

    // A client-generated id echoed back so the frontend can reconcile its
    // optimistic local message with the persisted one (see chatSlice.messageAckReceived).
    clientId: { type: String, index: true },

    status: { type: String, enum: ['sent', 'delivered', 'read'], default: 'sent' },

    // Denormalized snapshot of the message being replied to, so the UI can
    // render a quote without an extra round trip (and it survives the
    // original being edited/deleted later).
    replyTo: {
      messageId: { type: mongoose.Schema.Types.ObjectId, ref: 'Message' },
      text: String,
      senderId: mongoose.Schema.Types.ObjectId,
    },

    reactions: [
      {
        _id: false,
        userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
        emoji: { type: String, required: true },
      },
    ],

    editedAt: { type: Date, default: null },
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

messageSchema.index({ conversationId: 1, createdAt: 1 });

export default mongoose.model('Message', messageSchema);
