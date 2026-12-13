/**
 * The link that confirms a registered e-mail address (#174 SR10, decision
 * S8): signed with a key that contains the address, so it stops working
 * once the address has changed. Port; the JWT implementation is in
 * infrastructure.
 */
export abstract class EmailVerificationTokens {
  abstract sign(userId: number, email: string): string;
  /** The user id of a confirmation token, unverified; null for any other token. */
  abstract subjectOf(token: string): number | null;
  /** Whether the token is valid for this address and not expired. */
  abstract verify(token: string, email: string): boolean;
}
