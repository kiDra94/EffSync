import { Injectable } from "@nestjs/common";
import { EmailPreferenceRepository } from "./ports/email.repository";
import type { EmailPreferenceChanges } from "./ports/notification-records";

/**
 * A user's e-mail preferences (T46); created with the schema's defaults
 * (all mails on, no digest, daily) on the first read.
 */
@Injectable()
export class EmailPreferencesService {
  constructor(private readonly preferences: EmailPreferenceRepository) {}

  get(userId: number) {
    return this.preferences.upsert(userId, {});
  }

  /**
   * #161 (review CM2): switching the digest on starts it fresh, so the first
   * one covers one day or one week, not the whole time it was off.
   */
  async update(userId: number, changes: EmailPreferenceChanges) {
    if (changes.email_digest === true) {
      const current = await this.preferences.find(userId);
      if (!current?.email_digest) {
        return this.preferences.upsert(userId, {
          ...changes,
          last_digest_at: null,
        });
      }
    }
    return this.preferences.upsert(userId, changes);
  }
}
