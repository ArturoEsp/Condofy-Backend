import { Injectable } from '@nestjs/common';
import {
  InePhotoPolicy,
  SecurityConfigEntity,
} from '../../domain/entities/security-config.entity';
import { SecurityConfigRepository } from '../../domain/repositories/security-config.repository';

@Injectable()
export class GetSecurityConfigUseCase {
  constructor(
    private readonly securityConfigRepository: SecurityConfigRepository,
  ) {}

  async execute(condominiumId: string): Promise<SecurityConfigEntity> {
    const config =
      await this.securityConfigRepository.findByCondominiumId(condominiumId);

    if (config) {
      return config;
    }

    return {
      condominiumId,
      generalProvidersInePolicy: InePhotoPolicy.OPTIONAL,
      visitorsInePolicy: InePhotoPolicy.DISABLED,
    };
  }
}
