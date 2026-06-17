export type Provider = 'anthropic' | 'google';
export type Viewport = 'mobile' | 'tablet' | 'desktop';

export interface GeneratedComponent {
  id: string;
  prompt: string;
  code: string;
  createdAt: Date;
  viewport: Viewport;
}
