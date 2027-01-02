import { createHash, randomBytes } from 'node:crypto';
import type { GeminiQuota } from '../types/api';
import { getGeminiQuota, quotaDay } from './gemini-quota';

/** How many questions one visitor may ask per day, so that nobody uses up the quota all visitors share. */
export const QUESTIONS_PER_VISITOR = 10;

// In memory only, like the shared counts in gemini-quota.ts. Visitors are
// stored as a salted hash of their IP address, and both the counts and the salt
// are replaced each day (see /privacy).
const usedByVisitor = new Map<string, number>();
let salt = '';
let day = '';

function startDayIfNeeded(now: Date) {
  const today = quotaDay(now);
  if (today === day) return;
  day = today;
  salt = randomBytes(16).toString('hex');
  usedByVisitor.clear();
}

/**
 * The address a request came from. Render sits behind Cloudflare, which sets
 * CF-Connecting-IP itself, so a visitor can't make it up; the others are for
 * servers without Cloudflare. Visitors behind one address share their questions.
 */
export function visitorAddress(request: Request, clientAddress: string): string {
  return (
    request.headers.get('cf-connecting-ip') ??
    request.headers.get('x-forwarded-for')?.split(',')[0].trim() ??
    clientAddress
  );
}

function visitorKey(address: string, now: Date): string {
  startDayIfNeeded(now);
  return createHash('sha256').update(salt).update(address).digest('hex');
}

/** Counts a question for this visitor, or returns false if they have none left today. */
export function takeQuestion(address: string, now = new Date()): boolean {
  const key = visitorKey(address, now);
  const used = usedByVisitor.get(key) ?? 0;
  if (used >= QUESTIONS_PER_VISITOR) return false;
  usedByVisitor.set(key, used + 1);
  return true;
}

/** Gives a question back when it got no answer. */
export function returnQuestion(address: string, now = new Date()) {
  const key = visitorKey(address, now);
  const used = usedByVisitor.get(key) ?? 0;
  if (used > 0) usedByVisitor.set(key, used - 1);
}

/** What this visitor can still ask today: their own questions, or fewer if the shared quota runs out first. */
export function getVisitorQuota(address: string, now = new Date()): GeminiQuota {
  const shared = getGeminiQuota(now);
  const own = QUESTIONS_PER_VISITOR - (usedByVisitor.get(visitorKey(address, now)) ?? 0);
  return { ...shared, remaining: Math.min(shared.remaining, own), exhausted: shared.exhausted || own === 0 };
}
