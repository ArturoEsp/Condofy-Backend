import { Injectable } from '@nestjs/common';
import {
  InePhotoPolicy,
  SecurityConfigEntity,
} from '../../domain/entities/security-config.entity';
import { SecurityConfigRepository } from '../../domain/repositories/security-config.repository';

export interface UpdateSecurityConfigCommand {
  condominiumId: string;
  generalProvidersInePolicy?: InePhotoPolicy;
  visitorsInePolicy?: InePhotoPolicy;
}

@Injectable()
export class UpdateSecurityConfigUseCase {
  constructor(
    private readonly securityConfigRepository: SecurityConfigRepository,
  ) {}

  async execute(
    command: UpdateSecurityConfigCommand,
  ): Promise<SecurityConfigEntity> {
    return await this.securityConfigRepository.upsertByCondominiumId({
      condominiumId: command.condominiumId,
      generalProvidersInePolicy: command.generalProvidersInePolicy,
      visitorsInePolicy: command.visitorsInePolicy,
    });
  }
}
