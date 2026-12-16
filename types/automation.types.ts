
export type TriggerMode = "keyword" | "any";

// Public reply configuration returned by the backend
export interface PublicReply {
  enabled: boolean;

  // Legacy field for backward compatibility
  message: string;

  // Multiple public reply templates
  messages?: string[];
}

// Public reply configuration submitted to the backend
export interface PublicReplyPayload {
  enabled: boolean;
  messages: string[];

  // Optional legacy field
  message?: string;
}

// NEW: Follower verification configuration
export interface FollowerVerification {
  enabled: boolean;

  openingMessage: string;

  buttonTitle: string;

  followInvitationMessage: string;
}

// NEW: Follower verification request payload
export type FollowerVerificationPayload =
  FollowerVerification;

export interface Automation {
  _id: string;
  name: string;
  instagramAccountId: string;
  mediaId: string;

  triggerMode?: TriggerMode;

  keywords: string[];
  message: string;
  productLink: string;

  // NEW: Optional for backward compatibility
  followerVerification?: FollowerVerification;

  publicReply: PublicReply;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export type CreateAutomationPayload = Pick<
  Automation,
  | "name"
  | "mediaId"
  | "keywords"
  | "message"
  | "productLink"
  | "isActive"
> & {
  triggerMode: TriggerMode;

  // NEW: Follower verification configuration
  followerVerification?: FollowerVerificationPayload;

  publicReply: PublicReplyPayload;
};

// UPDATED: Support partial nested follower verification updates
export type UpdateAutomationPayload = Partial<
  Omit<CreateAutomationPayload, "followerVerification">
> & {
  followerVerification?: Partial<FollowerVerificationPayload>;
};

export type AutomationSummary = Pick<
  Automation,
  | "_id"
  | "mediaId"
  | "name"
  | "triggerMode"
  | "keywords"
  | "isActive"
>;
