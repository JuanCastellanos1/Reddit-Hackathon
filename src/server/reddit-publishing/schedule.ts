import { parseRoundId, shiftRoundId, utcRoundId } from '../daily-round/edition.ts';
import type { Publication } from './publish.ts';

export function plannedDates(now: Date): [string, string] {
  const today = utcRoundId(now);
  return [shiftRoundId(today, 1), shiftRoundId(today, 2)];
}

export async function runScheduledEdition(
  id: unknown,
  now: Date,
  publish: (id: string) => Promise<Publication>,
): Promise<Publication | { state: 'missed' }> {
  const intended = parseRoundId(id);
  if (!intended || intended !== utcRoundId(now)) return { state: 'missed' };
  return publish(intended);
}
