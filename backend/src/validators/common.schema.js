import { z } from 'zod';

export const positiveId = z.number().int().positive().max(4294967295);
