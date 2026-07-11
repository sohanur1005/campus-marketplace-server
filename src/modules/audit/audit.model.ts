import { Schema, model, Document, Types } from 'mongoose';

export interface IAuditLog extends Document {
  admin: Types.ObjectId | string; // Can be user ID or 'SYSTEM' / 'GUEST'
  action: string;
  targetId?: string;
  ipAddress?: string;
  details?: string;
  createdAt: Date;
}

const auditLogSchema = new Schema<IAuditLog>(
  {
    admin: {
      type: Schema.Types.Mixed,
      required: true,
    },
    action: {
      type: String,
      required: true,
    },
    targetId: {
      type: String,
      default: '',
    },
    ipAddress: {
      type: String,
      default: '',
    },
    details: {
      type: String,
      default: '',
    },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
  }
);

auditLogSchema.index({ action: 1, createdAt: -1 });

export const AuditLog = model<IAuditLog>('AuditLog', auditLogSchema);
export default AuditLog;
