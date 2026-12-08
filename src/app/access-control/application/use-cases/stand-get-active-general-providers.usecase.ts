import { Injectable } from '@nestjs/common';
import { GeneralProviderAccessEntity } from '../../domain/entities/general-provider-access.entity';
import { GeneralProvidersRepository } from '../../domain/repositories/general-providers.repository';
import { AccessIdentificationStorageService } from '../../domain/services/access-identification-storage.service';

export interface StandGetActiveGeneralProvidersDto {
  condominiumId: string;
  search?: string;
}

@Injectable()
export class StandGetActiveGeneralProvidersUseCase {
  constructor(
    private readonly generalProvidersRepository: GeneralProvidersRepository,
    private readonly accessIdStorageService: AccessIdentificationStorageService,
  ) {}

  async execute(
    dto: StandGetActiveGeneralProvidersDto,
  ): Promise<GeneralProviderAccessEntity[]> {
    const providers = await this.generalProvidersRepository.findActive(
      dto.condominiumId,
      dto.search,
    );

    await Promise.all(
      providers.map(async (provider) => {
        if (provider.inePhotoKey) {
          provider.inePhotoUrl =
            await this.accessIdStorageService.resolvePresignedUrl(
              provider.inePhotoKey,
            );
        }
      }),
    );

    return providers;
  }
}
