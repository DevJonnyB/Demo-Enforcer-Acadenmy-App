import {
  DeleteObjectsCommand,
  GetObjectCommand,
  ListObjectsV2Command,
  PutObjectCommand,
  S3Client,
  type S3ClientConfig,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

import { env } from '../config/env.js';

const s3Config: S3ClientConfig = {
  region: env.awsRegion,
  credentials: {
    accessKeyId: env.awsAccessKeyId,
    secretAccessKey: env.awsSecretAccessKey,
  },
  forcePathStyle: env.awsS3ForcePathStyle,
};

if (env.awsS3Endpoint) {
  s3Config.endpoint = env.awsS3Endpoint;
}

if (!env.awsS3UseTls) {
  s3Config.tls = false;
}

const s3 = new S3Client(s3Config);

export const uploadObject = async (key: string, body: Buffer, contentType?: string) => {
  await s3.send(
    new PutObjectCommand({
      Bucket: env.s3Bucket,
      Key: key,
      Body: body,
      ContentType: contentType,
    }),
  );
  return {
    path: key,
    url: `https://${env.s3Bucket}.s3.${env.awsRegion}.amazonaws.com/${key}`,
  };
};

export const deleteObjects = async (keys: string[]) => {
  if (!keys.length) return;
  await s3.send(
    new DeleteObjectsCommand({
      Bucket: env.s3Bucket,
      Delete: {
        Objects: keys.map((Key) => ({ Key })),
      },
    }),
  );
};

export const getPublicUrl = (key: string) => {
  return `https://${env.s3Bucket}.s3.${env.awsRegion}.amazonaws.com/${key}`;
};

export const createSignedDownloadUrl = async (key: string, expiresIn = 3600) => {
  const command = new GetObjectCommand({ Bucket: env.s3Bucket, Key: key });
  return getSignedUrl(s3, command, { expiresIn });
};

export const listObjects = async (prefix?: string) => {
  const response = await s3.send(
    new ListObjectsV2Command({
      Bucket: env.s3Bucket,
      Prefix: prefix,
    }),
  );
  return response.Contents?.map((item: any) => ({ name: item.Key ?? '', size: item.Size ?? 0 })) ?? [];
};
