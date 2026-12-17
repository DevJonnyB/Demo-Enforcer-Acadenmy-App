import dotenv from 'dotenv';

dotenv.config();

const required = (value: string | undefined, name: string) => {
  if (!value) {
    throw new Error(`Missing environment variable ${name}`);
  }
  return value;
};

const normalizeOrigin = (value?: string | null) => {
  if (!value) return undefined;
  const trimmed = value.trim();
  if (!trimmed) return undefined;
  return trimmed.replace(/\/$/, '');
};

const optional = (value?: string | null) => {
  if (!value) return undefined;
  const trimmed = value.trim();
  return trimmed ? trimmed : undefined;
};

const parseBoolean = (value: string | undefined, defaultValue: boolean) => {
  if (value === undefined || value === null) return defaultValue;
  const normalized = value.trim().toLowerCase();
  if (!normalized) return defaultValue;
  if (['true', '1', 'yes', 'y'].includes(normalized)) return true;
  if (['false', '0', 'no', 'n'].includes(normalized)) return false;
  return defaultValue;
};

const defaultFrontendOrigin = normalizeOrigin(process.env.FRONTEND_URL) ?? 'http://localhost:5173';

const parseAllowedOrigins = () => {
  const raw = process.env.FRONTEND_ALLOWED_ORIGINS ?? '';
  const extras = raw
    .split(',')
    .map((entry) => normalizeOrigin(entry))
    .filter((origin): origin is string => Boolean(origin));
  const unique = Array.from(new Set([defaultFrontendOrigin, ...extras]));
  return unique;
};

const awsS3Endpoint = optional(process.env.AWS_S3_ENDPOINT);
const awsS3ForcePathStyle = parseBoolean(process.env.AWS_S3_FORCE_PATH_STYLE, Boolean(awsS3Endpoint));
const awsS3UseTls = parseBoolean(process.env.AWS_S3_USE_TLS, true);

export const env = {
  nodeEnv: process.env.NODE_ENV ?? 'development',
  port: Number(process.env.PORT ?? 4000),
  mongoUri: required(process.env.MONGO_URI, 'MONGO_URI'),
  jwtSecret: required(process.env.JWT_SECRET, 'JWT_SECRET'),
  jwtExpiresIn: process.env.JWT_EXPIRES_IN ?? '12h',
  awsRegion: required(process.env.AWS_REGION, 'AWS_REGION'),
  awsAccessKeyId: required(process.env.AWS_ACCESS_KEY_ID, 'AWS_ACCESS_KEY_ID'),
  awsSecretAccessKey: required(process.env.AWS_SECRET_ACCESS_KEY, 'AWS_SECRET_ACCESS_KEY'),
  s3Bucket: required(process.env.S3_BUCKET, 'S3_BUCKET'),
  awsS3Endpoint,
  awsS3ForcePathStyle,
  awsS3UseTls,
  frontendUrl: defaultFrontendOrigin,
  frontendAllowedOrigins: parseAllowedOrigins(),
};
