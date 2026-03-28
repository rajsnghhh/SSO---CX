export async function generatePKCE() {
  // Generate strong code_verifier (64 bytes = 128 hex chars)
  const array = new Uint8Array(64);
  crypto.getRandomValues(array);

  const verifier = Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('');

  const encoder = new TextEncoder();
  const data = encoder.encode(verifier);
  const hash = await crypto.subtle.digest('SHA-256', data);

  const challenge = btoa(String.fromCharCode(...new Uint8Array(hash)))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');

  return { verifier, challenge };
}