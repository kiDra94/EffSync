import { formatDay } from '@/components/documents/documentFiles';

/**
 * #147 FE15: a permission's validity in words, the same in the admin card and
 * on "Meine Rechte": "Unbefristet", or "01.11.2026 bis 31.12.2026" with
 * "sofort" and "unbefristet" for a missing start or end.
 */
export function validityText(perm, t, language) {
    if (!perm.valid_from && !perm.valid_to) return t('admin.always');
    return t('admin.validRange', {
        from: formatDay(perm.valid_from, language) || t('admin.now'),
        to: formatDay(perm.valid_to, language) || t('admin.open'),
    });
}
