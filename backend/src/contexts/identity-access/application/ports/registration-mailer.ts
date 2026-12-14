/**
 * The mails of the registration (#174 SR10, decision S8): the confirmation
 * link for a new account, and a notice to the owner when someone registers
 * with an address that already has an account. identity-access defines the
 * port; notifications implements it (RegistrationMail).
 */
export abstract class RegistrationMailer {
  abstract sendConfirmationLink(
    user: { user_id: number; email: string },
    token: string,
  ): Promise<void>;
  abstract sendAccountExists(user: {
    user_id: number;
    email: string;
  }): Promise<void>;
}
