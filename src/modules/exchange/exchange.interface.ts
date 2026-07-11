import { Document, Types } from 'mongoose';
import { ExchangeStatus } from '../../constants/enums.js';

export interface IExchange extends Document {
  requestingProduct: Types.ObjectId; // The product offered by requester
  targetProduct: Types.ObjectId;     // The product requester wants
  requester: Types.ObjectId;
  owner: Types.ObjectId;
  status: keyof typeof ExchangeStatus;
  proposedItems: string[];           // Additional comments/cash adjustments (e.g. "My laptop + $100 cash")
  createdAt: Date;
  updatedAt: Date;
}
