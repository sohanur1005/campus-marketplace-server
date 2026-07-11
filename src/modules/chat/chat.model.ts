import { Schema, model } from 'mongoose';
import { IChat } from './chat.interface.js';

const chatSchema = new Schema<IChat>(
  {
    members: [
      {
        type: Schema.Types.ObjectId,
        ref: 'User',
        required: true,
      },
    ],
    lastMessage: {
      type: Schema.Types.ObjectId,
      ref: 'Message',
    },
  },
  {
    timestamps: true,
  }
);

// Index to quickly fetch a student's active conversation lists
chatSchema.index({ members: 1 });

export const Chat = model<IChat>('Chat', chatSchema);
export default Chat;
