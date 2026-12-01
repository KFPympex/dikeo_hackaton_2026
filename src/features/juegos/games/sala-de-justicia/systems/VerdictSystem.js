/** Devuelve unidades enteras (centavos para MXN), o Infinity como elección explícita. */
export function parseAmount(value, decimals = false) {
  if (typeof value !== 'string') return null;
  const raw = value.trim();
  if (/^(∞|infinito)$/i.test(raw)) return Infinity;
  if (!(decimals ? /^\d+(?:[.,]\d{1,2})?$/ : /^\d+$/).test(raw)) return null;
  const [whole, fraction = ''] = raw.replace(',', '.').split('.');
  return BigInt(decimals ? whole + fraction.padEnd(2, '0') : whole);
}

export class VerdictSystem {
  /** Evalúa contra la ficha del libro, sin duplicar su categoría ni sus importes. */
  evaluate(caseData, law, { responsibleIds, categoryId, months, fine }) {
    const validIds = caseData.participants.map(({ characterId }) => characterId);
    if (!law || law.id !== caseData.lawId || !categoryId || !Array.isArray(responsibleIds) || !responsibleIds.length ||
      new Set(responsibleIds).size !== responsibleIds.length ||
      !responsibleIds.every((id) => validIds.includes(id))) return null;
    const prison = parseAmount(months);
    const penalty = parseAmount(fine, true);
    if (prison === null || penalty === null) return null;
    const checks = {
      responsibility: responsibleIds.length === caseData.responsibleIds.length &&
        responsibleIds.every((id) => caseData.responsibleIds.includes(id)),
      category: categoryId === law.categoryId,
      prison: prison === BigInt(law.prison),
      fine: penalty === BigInt(Math.round(law.fine.mxn * 100)),
    };
    return this.describe(caseData, Object.values(checks).every(Boolean), checks);
  }

  describe(caseData, correct, checks) {
    return { correct, checks, points: correct ? 100 : 0, rewardId: correct ? caseData.rewardAnimationId : null };
  }
}
