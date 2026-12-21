/** What a score means on the street, said plainly and without promising anything. */
export function describe(score: number): string {
  if (score >= 85) return 'Lit, with people about';
  if (score >= 70) return 'Lit, quieter at this hour';
  if (score >= 60) return 'Dimmer, few people about';
  return 'Little or no lighting';
}
