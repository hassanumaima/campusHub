import { randomInt } from 'node:crypto';

// No 0/O or 1/I/L, because organizers may type codes by hand.
const ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const CODE_LENGTH = 8;

export const generateTicketCode = () => {
  let code = '';
  for (let i = 0; i < CODE_LENGTH; i++) {
    code += ALPHABET[randomInt(ALPHABET.length)];
  }
  return `CH-${code}`;
};
