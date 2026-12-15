# Rule: no ID numbers in free-text notes (control I3, risk R3)

The notes field on customers refuses any 12-digit number (the format of a Kazakh IIN) with a message that explains why.
Tests: `backend/test/notes-guard.spec.ts`.

Owner: Danial Tynymbay.
