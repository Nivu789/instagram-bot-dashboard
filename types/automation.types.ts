export type TriggerMode = "keyword" | "any";

// Public reply configuration returned by the backend
export interface PublicReply {
  enabled: boolean;

  // Legacy field for backward compatibility
  message: string;

  // NEW: Multiple public reply templates
  messages?: string[];
}

// NEW: Public reply configuration submitted to the backend
export interface PublicReplyPayload {
  enabled: boolean;
  messages: string[];

  // Optional legacy field
  message?: string;
}

export interface Automation {
  _id: string;
  name: string;
  instagramAccountId: string;
  mediaId: string;

  triggerMode?: TriggerMode;

  keywords: string[];
  message: string;
  productLink: string;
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

  // UPDATED: Use the new public reply payload
  publicReply: PublicReplyPayload;
};

export type UpdateAutomationPayload =
  Partial<CreateAutomationPayload>;

export type AutomationSummary = Pick<
  Automation,
  | "_id"
  | "mediaId"
  | "name"
  | "triggerMode"
  | "keywords"
  | "isActive"
>;