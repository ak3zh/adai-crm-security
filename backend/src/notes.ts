import { BadRequestException } from '@nestjs/common';

/** I3 — the notes field refuses 12-digit numbers (Kazakh IIN format) and says why. */
const TWELVE_DIGITS = /(^|\D)\d{12}(\D|$)/;

export function checkNotes(notes: unknown): void {
  if (typeof notes === 'string' && TWELVE_DIGITS.test(notes)) {
    throw new BadRequestException(
      'Notes must not contain ID numbers (12 digits). Do not store personal ID, health or address details in notes.',
    );
  }
}
