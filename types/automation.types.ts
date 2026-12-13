export type TriggerMode = "keyword" | "any";

export interface PublicReply {
  enabled: boolean;
  message: string;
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
  | "publicReply"
  | "isActive"
> & {
  triggerMode: TriggerMode;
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