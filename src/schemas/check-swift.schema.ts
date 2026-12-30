import { z } from 'zod';

export const checkSwiftSchema = z.object({
  paths: z.array(z.string().min(1)).min(1).optional().describe('Absolute paths of Swift files, or of folders for every Swift file in them.'),
  code: z.string().min(1).optional().describe('Or Swift code itself.'),
  ios: z.string().regex(/^\d+(\.\d+)?$/).optional().describe('The first iOS the app runs on, such as "17.0": an API whose replacement is newer is then left out, and symbols newer than it are named.'),
});
