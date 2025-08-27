import { apiRequest } from "./queryClient";
import type { InsertCall, Call } from "./types";

// API endpoints for Next.js routes
const API_ENDPOINTS = {
  AUTH: '/api/auth',
  VAPI: '/api/vapi',
  WEBHOOKS: '/api/webhooks',
} as const;

// Debug logging for API endpoints
console.log('API endpoints configured:', API_ENDPOINTS);

// Authentication API
export const authAPI = {
  // Create or update user after Firebase auth
  createOrUpdateUser: async (userData: {
    uid: string;
    email: string | null;
    displayName: string | null;
    photoURL: string | null;
  }) => {
    return apiRequest('POST', API_ENDPOINTS.AUTH, userData);
  },

  // Get current user info
  getCurrentUser: async () => {
    return apiRequest('GET', API_ENDPOINTS.AUTH);
  },
};

// VAPI API
export const vapiAPI = {
  // Get all VAPI calls
  getCalls: async () => {
    return apiRequest('GET', API_ENDPOINTS.VAPI);
  },

  // Create new VAPI call
  createCall: async (callData: {
    phoneNumber: string;
    script: string;
    voice: string;
  }) => {
    return apiRequest('POST', API_ENDPOINTS.VAPI, callData);
  },

  // Get specific call details
  getCall: async (callId: string) => {
    return apiRequest('GET', `${API_ENDPOINTS.VAPI}/${callId}`);
  },

  // Cancel a call
  cancelCall: async (callId: string) => {
    return apiRequest('POST', `${API_ENDPOINTS.VAPI}/${callId}/cancel`);
  },
};

// Webhooks API
export const webhooksAPI = {
  // Process incoming webhook
  processWebhook: async (webhookData: {
    type: string;
    data: any;
  }) => {
    return apiRequest('POST', API_ENDPOINTS.WEBHOOKS, webhookData);
  },
};

// Legacy functions for backward compatibility
export const createCall = async (callData: InsertCall): Promise<Call> => {
  // Transform InsertCall to the format expected by VAPI API
  const vapiCallData = {
    phoneNumber: callData.phone || '',
    script: callData.notes || '',
    voice: 'sarah' // Default voice
  };
  
  const response = await vapiAPI.createCall(vapiCallData);
  return response.json();
};

export const getCalls = async (): Promise<Call[]> => {
  const response = await vapiAPI.getCalls();
  const data = await response.json();
  return data.calls || [];
};
