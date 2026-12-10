// Sample data for building the UI. Replace with real API calls once the backend exists.

export type DeliveryStatus = "awaiting" | "delivered" | "expired";

export interface Delivery {
  id: string;
  label: string;
  status: DeliveryStatus;
  createdAt: string;
  deliveredAt?: string;
  photoUrl?: string;
}

const minutesAgo = (m: number) => new Date(Date.now() - m * 60_000).toISOString();

export const mockDeliveries: Delivery[] = [
  { id: "d1", label: "Amazon – headphones", status: "awaiting", createdAt: minutesAgo(5) },
  { id: "d2", label: "Flipkart – phone case", status: "delivered", createdAt: minutesAgo(180), deliveredAt: minutesAgo(95) },
  { id: "d3", label: "Swiggy Instamart", status: "expired", createdAt: minutesAgo(1440) },
];

/** Demo-only code generator. The real one-time code must come from the server. */
export function demoCode(): string {
  const n = crypto.getRandomValues(new Uint32Array(1))[0]! % 1_000_000;
  return n.toString().padStart(6, "0");
}
