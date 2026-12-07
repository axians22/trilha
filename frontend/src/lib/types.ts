/** The sign-in providers besides Google (Google has its own button, drawn by Google). */
export type OAuthProviderId = 'microsoft' | 'github' | 'linkedin';

/** GET /api/auth/config: what this server can sign in with. */
export interface AuthConfig {
  googleConfigured: boolean;
  googleClientId: string | null;
  providers: OAuthProviderId[];
}

export type Role = 'student' | 'mentor';

/** GET /api/me: the signed-in person. */
export interface Me {
  id: string;
  email: string;
  name: string | null;
  avatarUrl: string | null;
  role: Role;
}
