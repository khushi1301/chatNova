import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    avatarColor: { type: String, default: '#4C56F0' },
    status: { type: String, enum: ['online', 'away', 'offline'], default: 'offline' },
    lastSeenAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

// Never leak the password hash to API responses.
userSchema.set('toJSON', {
  transform: (_doc, ret) => {
    delete ret.passwordHash;
    delete ret.__v;
    return ret;
  },
});

export default mongoose.model('User', userSchema);
