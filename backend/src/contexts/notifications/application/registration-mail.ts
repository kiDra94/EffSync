import { Injectable } from "@nestjs/common";
import { RegistrationMailer } from "../../identity-access/application";
import { frontendUrl } from "../../../shared/application/frontend-url";
import { EmailService } from "./email.service";

/** identity-access's RegistrationMailer (#174 SR10); the token in the fragment. */
@Injectable()
export class RegistrationMail extends RegistrationMailer {
  constructor(private readonly email: EmailService) {
    super();
  }

  async sendConfirmationLink(
    user: { user_id: number; email: string },
    token: string,
  ) {
    const sent = await this.email.sendEmailConfirmation(
      user.user_id,
      user.email,
      `${frontendUrl()}/verify-email#token=${token}`,
    );
    if (!sent) throw new Error("Bestätigungs-Mail wurde nicht gesendet");
  }

  async sendAccountExists(user: { user_id: number; email: string }) {
    const sent = await this.email.sendAccountExistsEmail(
      user.user_id,
      user.email,
    );
    if (!sent) throw new Error("Hinweis-Mail wurde nicht gesendet");
  }
}
