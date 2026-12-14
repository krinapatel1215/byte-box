/**
 * Demo-only OTP generator using the Web Crypto API (never Math.random for codes).
 * In production OTPs are generated and hashed on the server (Node.js API bridge);
 * the browser receives the plain codes exactly once.
 */
export function generateOtp(length = 6): string {
  const buf = new Uint32Array(length);
  crypto.getRandomValues(buf);
  return Array.from(buf, (n) => String(n % 10)).join('');
}

export function generateOtpPair(): { dropOtp: string; pickupOtp: string } {
  const dropOtp = generateOtp();
  let pickupOtp = generateOtp();
  while (pickupOtp === dropOtp) pickupOtp = generateOtp();
  return { dropOtp, pickupOtp };
}
