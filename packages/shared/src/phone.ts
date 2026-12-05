import { parsePhoneNumberFromString } from 'libphonenumber-js';
import { z } from 'zod';

/**
 * Remove qualquer caractere não numérico e limita ao tamanho máximo de um número brasileiro com DDI 55 (13 dígitos).
 */
export function sanitizePhoneDigits(value: string): string {
  return String(value ?? '').replace(/\D/g, '').slice(0, 13);
}

/**
 * Normaliza e valida um telefone brasileiro usando libphonenumber-js (região BR).
 * Aceita formatos como "(11) 98765-4321", "+55 11 98765-4321", "5511987654321" e "11987654321".
 * Retorna o número em E.164 sem o sinal "+", ex: "5511987654321".
 * Retorna null se o telefone for inválido.
 */
export function normalizeBrPhone(raw: string): string | null {
  if (!raw || typeof raw !== 'string') return null;

  const trimmed = raw.trim();
  if (!trimmed) return null;

  // Se contiver letras, rejeita explicitamente para não aceitar "11abc987654321"
  if (/[a-zA-Z]/.test(trimmed)) return null;

  const digits = trimmed.replace(/\D/g, '');
  if (digits.length < 10 || digits.length > 13) return null;

  const candidate =
    digits.startsWith('55') && (digits.length === 12 || digits.length === 13)
      ? `+${digits}`
      : digits;

  const parsed = parsePhoneNumberFromString(candidate, 'BR');
  if (!parsed || !parsed.isValid() || parsed.country !== 'BR') {
    return null;
  }

  return parsed.number.replace(/^\+/, '');
}

/**
 * Formata um número normalizado (ou dígitos) para exibição amigável na interface.
 */
export function formatBrPhoneDisplay(raw: string): string {
  const digits = String(raw ?? '').replace(/\D/g, '');
  const local = digits.startsWith('55') && digits.length >= 12 ? digits.slice(2) : digits;

  if (local.length === 11) {
    return `(${local.slice(0, 2)}) ${local.slice(2, 7)}-${local.slice(7)}`;
  }
  if (local.length === 10) {
    return `(${local.slice(0, 2)}) ${local.slice(2, 6)}-${local.slice(6)}`;
  }
  return digits;
}

export const brPhoneSchema = z
  .string({ error: 'Telefone é obrigatório' })
  .trim()
  .min(1, 'Telefone é obrigatório')
  .transform((val, ctx) => {
    const normalized = normalizeBrPhone(val);
    if (!normalized) {
      ctx.addIssue({
        code: 'custom',
        message: 'Telefone inválido. Informe DDD + número com 10 ou 11 dígitos (ex.: 11987654321).',
      });
      return z.NEVER;
    }
    return normalized;
  });
