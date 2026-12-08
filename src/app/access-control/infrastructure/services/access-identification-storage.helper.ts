import {
  BadRequestException,
  Inject,
  Injectable,
  Logger,
} from '@nestjs/common';
import { PROVIDES_NAMES } from '@/common/enums/provides-names.enums';
import { UploadModule } from '@/common/enums/upload-module.enum';
import { StorageService } from '@/core/domain/services/storage.service';
import { AccessIdentificationStorageService } from '../../domain/services/access-identification-storage.service';

@Injectable()
export class AccessIdentificationStorageHelper implements AccessIdentificationStorageService {
  private readonly logger = new Logger(AccessIdentificationStorageHelper.name);

  constructor(
    @Inject(PROVIDES_NAMES.StorageService)
    private readonly storageService: StorageService,
  ) {}

  validateInePhotoKey(
    condominiumId: string,
    inePhotoKey?: string | null,
  ): string | undefined {
    const cleanKey = inePhotoKey?.trim();
    if (!cleanKey) {
      return undefined;
    }

    const expectedPrefix = `condominiums/${condominiumId}/${UploadModule.ACCESS_IDENTIFICATIONS}/`;
    if (!cleanKey.startsWith(expectedPrefix) || cleanKey.includes('..')) {
      throw new BadRequestException(
        'La clave de la fotografía de identificación no es válida para este condominio.',
      );
    }

    return cleanKey;
  }

  async resolvePresignedUrl(
    inePhotoKey?: string | null,
    expiresInSeconds: number = 3600,
  ): Promise<string | undefined> {
    const cleanKey = inePhotoKey?.trim();
    if (!cleanKey) {
      return undefined;
    }

    try {
      return await this.storageService.getPresignedUrl(
        cleanKey,
        expiresInSeconds,
      );
    } catch (error) {
      this.logger.warn(
        `No se pudo generar URL firmada para la identificación (${cleanKey}): ${
          error instanceof Error ? error.message : String(error)
        }`,
      );
      return undefined;
    }
  }
}
