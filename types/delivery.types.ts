export type DeliveryStatus =
  | "pending"
  | "sent"
  | "failed";

export type PublicReplyStatus =
  | DeliveryStatus
  | "skipped";

export interface PublicReplyDelivery {
  status: PublicReplyStatus;

  // NEW: Selected public reply template
  template?: string | null;

  // NEW: Final rendered public reply
  message?: string | null;

  replyId: string | null;
  error: string | null;
  sentAt: string | null;
}

export interface Delivery {
  _id: string;

  automationId: {
    _id: string;
    name: string;
  } | null;

  instagramAccountId: string;
  commentId: string;
  mediaId: string;
  recipientId: string;
  messageId: string | null;

  status: DeliveryStatus;

  error: string | null;
  sentAt: string | null;

  publicReply?: PublicReplyDelivery;

  createdAt: string;
  updatedAt: string;
}