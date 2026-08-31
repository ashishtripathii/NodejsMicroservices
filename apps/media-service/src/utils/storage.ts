import {
  DeleteObjectCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import { randomUUID } from "node:crypto";
import { env } from "../config/env";

function getClientInfo(): S3Client {
  const endpoint = env.AWS_ENDPOINT_URL_S3;
  const accessKeyId = env.AWS_ACCESS_KEY_ID;
  const secretAccessKey = env.AWS_SECRET_ACCESS_KEY;
  const region = env.AWS_REGION;

  if (!endpoint || !accessKeyId || !secretAccessKey || !region) {
    throw new Error("Storage environment variables are missing");
  }

  return new S3Client({
    region,
    endpoint,
    credentials: {
      accessKeyId,
      secretAccessKey,
    },
    forcePathStyle: true,
  });
}

export async function uploadBuffer(
  buffer: Buffer,
  contentType = "image/jpeg",
): Promise<{
  imageUrl: string;
  publicId: string;
}> {
  const bucket = env.STORAGE_BUCKET;
  const endpoint = env.AWS_ENDPOINT_URL_S3;

  if (!bucket || !endpoint) {
    throw new Error("Storage endpoint and bucket are missing");
  }

  const Key = `support-task/${randomUUID()}`;

  try {
    await getClientInfo().send(
      new PutObjectCommand({
        Bucket: bucket,
        Key,
        Body: buffer,
        ContentType: contentType,
      }),
    );
  } catch (error) {
    console.error("S3 PUT OBJECT FAILED", {
      error,
      bucket,
      Key,
      region: env.AWS_REGION,
      endpoint,
    });

    throw error;
  }

  const baseUrl = endpoint.endsWith("/") ? endpoint.slice(0, -1) : endpoint;

  return {
    publicId: Key,
    imageUrl: `${baseUrl}/${bucket}/${Key}`,
  };
}

export async function deleteObject(key: string): Promise<void> {
  const bucket = env.STORAGE_BUCKET;

  if (!bucket) {
    throw new Error("Storage bucket is missing");
  }

  try {
    await getClientInfo().send(
      new DeleteObjectCommand({
        Bucket: bucket,
        Key: key,
      }),
    );
  } catch (error) {
    console.error("S3 DELETE OBJECT FAILED", {
      error,
      bucket,
      key,
      region: env.AWS_REGION,
    });

    throw error;
  }
}
