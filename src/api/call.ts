import axios from "axios";

export interface CallPayload {
  phoneNumber: string;
  message: string;
}

export interface CallResponse {
  success: boolean;
  callSid?: string;
  error?: string;
}

const CALL_ENDPOINT = "/.netlify/functions/call";

export async function initiateCall(payload: CallPayload): Promise<CallResponse> {
  const { data } = await axios.post<CallResponse>(CALL_ENDPOINT, payload, {
    headers: { "Content-Type": "application/json" },
  });
  return data;
}
