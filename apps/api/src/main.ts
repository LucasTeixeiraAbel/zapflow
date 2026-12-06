import { NestFactory } from '@nestjs/core';
import helmet from 'helmet';
import { AppModule } from './app.module';

async function bootstrap() {
  if (process.env.NODE_ENV === 'production') {
    const jwtSecret = process.env.JWT_SECRET;
    const encryptionKey = process.env.ENCRYPTION_KEY;
    if (!jwtSecret || jwtSecret.length < 32) {
      throw new Error('Configure JWT_SECRET com pelo menos 32 caracteres em produção.');
    }
    if (!encryptionKey || encryptionKey.length < 32) {
      throw new Error('Configure ENCRYPTION_KEY com pelo menos 32 caracteres em produção.');
    }
    if (jwtSecret === encryptionKey) {
      throw new Error('JWT_SECRET e ENCRYPTION_KEY devem ser diferentes.');
    }
  }

  const app = await NestFactory.create(AppModule, {
    rawBody: true, // Necessário para validar assinatura X-Hub-Signature-256 dos webhooks da Meta
  });

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
      contentSecurityPolicy: false,
    }),
  );

  const defaultOrigins = [
    'http://localhost:3001',
    'http://127.0.0.1:3001',
    'https://zapflow-sage-eta.vercel.app',
  ];
  const envOrigins = process.env.CORS_ORIGINS
    ? process.env.CORS_ORIGINS.split(',').map((o) => o.trim()).filter(Boolean)
    : [];
  const allowedOrigins = Array.from(new Set([...defaultOrigins, ...envOrigins]));

  app.enableCors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, true);
      if (allowedOrigins.includes('*') || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      if (origin.endsWith('.vercel.app') && process.env.ALLOW_VERCEL_PREVIEWS === 'true') {
        return callback(null, true);
      }
      return callback(new Error('Origem não permitida pelo CORS'), false);
    },
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
    credentials: true,
  });

  const port = process.env.PORT || 3000;
  await app.listen(port, '0.0.0.0');
  console.log(`ZapFlow API ouvindo com sucesso na porta ${port}`);
}
bootstrap();
