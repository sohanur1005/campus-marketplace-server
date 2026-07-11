import { Document, Types } from 'mongoose';

export interface IChat extends Document {
  members: Types.ObjectId[];
  lastMessage?: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}
