export interface InstagramProfile {
  id: string;
  username: string;
  name?: string;
  profile_picture_url?: string;
  followers_count?: number;
  follows_count?: number;
  media_count?: number;
}

export interface InstagramConnection {
  accountId: string;
  connected: boolean;
  profile: InstagramProfile | null;
}

export interface IntegrationHealth {
  graphApiVersion: string;
  graphApiReachable: boolean;
  databaseConnected: boolean;
  subscriptionCheckSuccessful: boolean;
  commentsSubscribed: boolean | null;
  checkedAt: string;
}

export interface Settings {
  instagram: InstagramConnection;
  integration: IntegrationHealth;
}