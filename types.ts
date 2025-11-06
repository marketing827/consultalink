
export interface ZapispClient {
  client_id: string;
  client_name: string;
  client_email: string;
  client_phone: string;
  client_hash: string;
  client_invite_clicks: string;
  created_at: string;
}

export interface ZapispSuccessResponse {
  success: {
    cliente: ZapispClient;
    convidados: unknown[]; // Type is unknown based on API docs example
    convite: string;
  };
}

export interface ZapispErrorResponse {
  error: string;
}
