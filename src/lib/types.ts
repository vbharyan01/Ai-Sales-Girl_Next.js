// Call and InsertCall type definitions

export interface Call {
  id: string;
  phoneNumber: string;
  status: string;
  duration?: string;
  timestamp: string;
  voice: string;
  callType: string;
  twilioCallId: string;
  script: string;
  lastUpdated?: string;
}

export interface InsertCall {
  phone?: string;
  notes?: string;
  voice?: string;
  status?: string;
  timestamp?: string;
}

