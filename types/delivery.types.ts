
export type DeliveryStatus =
    | "pending"
    | "sent"
    | "failed";

export type PublicReplyStatus =
    | "skipped"
    | "pending"
    | "sent"
    | "failed";

export interface PublicReplyDelivery {
    status: PublicReplyStatus;

    replyId: string | null;
    error: string | null;
    sentAt: string | null;

    template?: string | null;
    message?: string | null;

    // Scheduling fields
    scheduledAt?: string | null;
    processingStartedAt?: string | null;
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

    // Comment details
    username?: string | null;
    commentText?: string | null;

    // Rendered private DM
    dmMessage?: string | null;

    status: DeliveryStatus;
    error: string | null;
    sentAt: string | null;

    // Scheduling fields
    scheduledAt?: string | null;
    processingStartedAt?: string | null;

    publicReply?: PublicReplyDelivery;

    createdAt: string;
    updatedAt: string;
}
