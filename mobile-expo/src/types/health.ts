export interface BackendHealthResponse {
  status: string;
  service: string;
  ai_provider: string;
  openai_configured: boolean;
}
