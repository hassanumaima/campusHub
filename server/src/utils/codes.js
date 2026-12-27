import { randomInt } from 'node:crypto';

// No 0/O or 1/I/L, because people may type codes by hand.
const ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';

const randomCode = (length) => {
  let code = '';
  for (let i = 0; i < length; i++) {
    code += ALPHABET[randomInt(ALPHABET.length)];
  }
  return code;
};

export const generateTicketCode = () => `CH-${randomCode(8)}`;

// Longer, because anyone can look up a certificate, so its ID must be impossible to guess.
export const generateCertificateId = () => `CERT-${randomCode(12)}`;
