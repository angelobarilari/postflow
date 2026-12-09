import type { CliContext, Options } from '../../../config/cli-types.ts';
import { readCloudinaryEnvironment } from '../../../config/cloudinary-environment.ts';
import { required } from '../../../lib/cli/required-option.ts';
import { createCloudinaryMediaUploader } from '../../../providers/cloudinary/upload-media.ts';
import { uploadMediaGroup } from '../media-import.ts';

export async function uploadMediaCommand(context: CliContext, options: Options) {
  const environment = readCloudinaryEnvironment(context.projectRoot);
  const upload = createCloudinaryMediaUploader(environment);
  return uploadMediaGroup(
    context.stateDir,
    required(options, '--plan'),
    required(options, '--group'),
    upload,
  );
}
