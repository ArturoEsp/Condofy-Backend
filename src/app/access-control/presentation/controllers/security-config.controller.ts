import { Body, Controller, Get, Put } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { ApiEndpoint } from '@/common/decorators/api-endpoint.decorator';
import { CondominiumId } from '@/common/decorators/condominium.decorator';
import { Roles } from '@/common/decorators/roles.decorator';
import { GetSecurityConfigUseCase } from '../../application/use-cases/get-security-config.usecase';
import { UpdateSecurityConfigUseCase } from '../../application/use-cases/update-security-config.usecase';
import { UpdateSecurityConfigRequest } from '../dtos/requests/update-security-config.request';
import * as Docs from '../docs/security-config.docs';

@ApiTags('Security Config')
@Controller(':condominiumKey/security/config')
export class SecurityConfigController {
  constructor(
    private readonly getSecurityConfigUseCase: GetSecurityConfigUseCase,
    private readonly updateSecurityConfigUseCase: UpdateSecurityConfigUseCase,
  ) {}

  @Get()
  @Roles('ADMIN', 'STAND', 'SUPERADMIN')
  @ApiEndpoint(Docs.getSecurityConfig)
  async getConfig(@CondominiumId() condominiumId: string) {
    return await this.getSecurityConfigUseCase.execute(condominiumId);
  }

  @Put()
  @Roles('ADMIN', 'SUPERADMIN')
  @ApiEndpoint(Docs.updateSecurityConfig)
  async updateConfig(
    @CondominiumId() condominiumId: string,
    @Body() dto: UpdateSecurityConfigRequest,
  ) {
    return await this.updateSecurityConfigUseCase.execute({
      condominiumId,
      generalProvidersInePolicy: dto.generalProvidersInePolicy,
      visitorsInePolicy: dto.visitorsInePolicy,
    });
  }
}
