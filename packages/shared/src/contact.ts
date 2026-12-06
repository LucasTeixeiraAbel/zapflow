import { z } from 'zod';
import { brPhoneSchema } from './phone';

export const consentStatusSchema = z.enum(['OPT_IN', 'OPT_OUT', 'PENDING']);
export const consentEvidenceSchema = z.string().trim().min(5, 'Descreva a origem da autorização').max(1000).optional();

export const createContactSchema = z.object({
  name: z
    .string({ error: 'Nome é obrigatório' })
    .trim()
    .min(1, 'Nome é obrigatório')
    .max(120, 'Nome muito longo'),
  phone: brPhoneSchema,
  email: z
    .union([z.string().trim().email('E-mail inválido'), z.literal(''), z.null()])
    .optional()
    .transform((val) => (val && val.length > 0 ? val : undefined)),
  tags: z.array(z.string().trim().min(1)).optional(),
  consentStatus: consentStatusSchema.optional(),
  consentEvidence: consentEvidenceSchema,
});

export const updateContactSchema = z.object({
  name: z.string().trim().min(1, 'Nome não pode ficar vazio').max(120).optional(),
  phone: brPhoneSchema.optional(),
  email: z
    .union([z.string().trim().email('E-mail inválido'), z.literal(''), z.null()])
    .optional()
    .transform((val) => (val && val.length > 0 ? val : null)),
  tags: z.array(z.string().trim().min(1)).optional(),
  consentStatus: consentStatusSchema.optional(),
  consentEvidence: consentEvidenceSchema,
});

export type CreateContactInput = z.infer<typeof createContactSchema>;
export type UpdateContactInput = z.infer<typeof updateContactSchema>;
