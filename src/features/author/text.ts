import { fill, lookup } from '../../lib/i18n';
import type { Vars } from '../../lib/i18n';

export const tx = (k: string, v: Vars = {}): string => fill(lookup('en', k), v);
