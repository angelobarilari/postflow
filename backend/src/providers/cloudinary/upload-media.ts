import { createReadStream } from 'node:fs';
import { v2 as cloudinary } from 'cloudinary';
import type { UploadApiOptions } from 'cloudinary';
import type { CloudinaryEnvironment } from '../../config/schemas/cloudinary-environment.ts';
import { OperationError } from '../../lib/operation-error.ts';
import { cloudinaryUploadResponseSchema } from './schemas/upload-response.ts';

type CloudinaryUploadInput = {
  filePath: string;
  resourceType: 'image' | 'video';
  folder: string;
  publicId: string;
  tags: string[];
};

function uploadError(error: unknown) {
  const status =
    typeof error === 'object' &&
    error !== null &&
    'http_code' in error &&
    typeof error.http_code === 'number'
      ? error.http_code
      : undefined;
  if (typeof status === 'number' && status >= 400 && status < 500)
    return new OperationError(
      'MEDIA_UPLOAD_FAILED',
      `Cloudinary rejected the upload (HTTP ${status}). Review the asset and account settings before retrying.`,
    );
  return new OperationError(
    'MEDIA_UPLOAD_UNCERTAIN',
    'Cloudinary upload outcome could not be confirmed; inspect Cloudinary before retrying.',
  );
}

export function createCloudinaryMediaUploader(environment: CloudinaryEnvironment) {
  cloudinary.config({
    cloud_name: environment.CLOUDINARY_CLOUD_NAME,
    api_key: environment.CLOUDINARY_API_KEY,
    api_secret: environment.CLOUDINARY_API_SECRET,
    secure: true,
  });

  return (input: CloudinaryUploadInput) => {
    const options: UploadApiOptions = {
      folder: input.folder,
      public_id: input.publicId,
      resource_type: input.resourceType,
      overwrite: false,
      tags: input.tags,
    };

    return new Promise<{ publicId: string; secureUrl: string; bytes: number }>(
      (resolve, reject) => {
        const callback = (error?: unknown, result?: unknown) => {
          if (error) {
            reject(uploadError(error));
            return;
          }
          const parsed = cloudinaryUploadResponseSchema.safeParse(result);
          if (!parsed.success) {
            reject(
              new OperationError(
                'MEDIA_UPLOAD_UNCERTAIN',
                'Cloudinary returned an invalid upload response; inspect Cloudinary before retrying.',
              ),
            );
            return;
          }
          resolve({
            publicId: parsed.data.public_id,
            secureUrl: parsed.data.secure_url,
            bytes: parsed.data.bytes,
          });
        };

        const uploadStream =
          input.resourceType === 'video'
            ? cloudinary.uploader.upload_chunked_stream(options, callback)
            : cloudinary.uploader.upload_stream(options, callback);
        const sourceStream = createReadStream(input.filePath);
        sourceStream.once('error', (error) => {
          uploadStream.destroy();
          reject(uploadError(error));
        });
        uploadStream.once('error', (error) => reject(uploadError(error)));
        sourceStream.pipe(uploadStream);
      },
    );
  };
}
