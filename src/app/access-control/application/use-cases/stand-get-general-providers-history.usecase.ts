import { Injectable } from '@nestjs/common';
import {
  GeneralProviderCategory,
  GeneralProviderStatus,
} from '../../domain/entities/general-provider-access.entity';
import {
  GeneralProvidersRepository,
  PaginatedGeneralProvidersResult,
} from '../../domain/repositories/general-providers.repository';
import { AccessIdentificationStorageService } from '../../domain/services/access-identification-storage.service';

export interface StandGetGeneralProvidersHistoryDto {
  condominiumId: string;
  status?: GeneralProviderStatus;
  category?: GeneralProviderCategory;
  search?: string;
  page?: number;
  size?: number;
}

@Injectable()
export class StandGetGeneralProvidersHistoryUseCase {
  constructor(
    private readonly generalProvidersRepository: GeneralProvidersRepository,
    private readonly accessIdStorageService: AccessIdentificationStorageService,
  ) {}

  async execute(
    dto: StandGetGeneralProvidersHistoryDto,
  ): Promise<PaginatedGeneralProvidersResult> {
    const result = await this.generalProvidersRepository.findHistory(dto);

    await Promise.all(
      result.providers.map(async (provider) => {
        if (provider.inePhotoKey) {
          provider.inePhotoUrl =
            await this.accessIdStorageService.resolvePresignedUrl(
              provider.inePhotoKey,
            );
        }
      }),
    );

    return result;
  }
}
