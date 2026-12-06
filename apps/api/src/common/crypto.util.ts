import { createCipheriv, createDecipheriv, createHash, randomBytes } from 'crypto';

const ALGORITHM = 'aes-256-gcm';

function getEncryptionKey(): Buffer {
  const secret = process.env.ENCRYPTION_KEY || process.env.JWT_SECRET;
  if (!secret && process.env.NODE_ENV === 'production') {
    throw new Error('ENCRYPTION_KEY deve estar configurada em produção.');
  }
  return createHash('sha256')
    .update(secret || 'zapflow-local-development-only')
    .digest();
}

export function encryptSecret(plainText: string): string {
  if (!plainText) return plainText;
  if (plainText.startsWith('enc:v1:')) return plainText;

  const iv = randomBytes(12);
  const key = getEncryptionKey();
  const cipher = createCipheriv(ALGORITHM, key, iv);

  const encrypted = Buffer.concat([cipher.update(plainText, 'utf8'), cipher.final()]);
  const authTag = cipher.getAuthTag();

  return `enc:v1:${iv.toString('hex')}:${authTag.toString('hex')}:${encrypted.toString('hex')}`;
}

export function decryptSecret(cipherText: string | null | undefined): string {
  if (!cipherText) return '';
  if (!cipherText.startsWith('enc:v1:')) {
    // Compatibilidade com tokens legados salvos antes da criptografia
    return cipherText;
  }

  const parts = cipherText.split(':');
  if (parts.length !== 5) return '';

  const [, , ivHex, tagHex, dataHex] = parts;
  const key = getEncryptionKey();
  const decipher = createDecipheriv(ALGORITHM, key, Buffer.from(ivHex, 'hex'));
  decipher.setAuthTag(Buffer.from(tagHex, 'hex'));

  const decrypted = Buffer.concat([
    decipher.update(Buffer.from(dataHex, 'hex')),
    decipher.final(),
  ]);
  return decrypted.toString('utf8');
}
