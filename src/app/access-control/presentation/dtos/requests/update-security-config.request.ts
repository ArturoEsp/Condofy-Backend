import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsOptional } from 'class-validator';
import { InePhotoPolicy } from '@/core/infrastructure/persistence/prisma/generated/enums';

export class UpdateSecurityConfigRequest {
  @ApiPropertyOptional({
    enum: InePhotoPolicy,
    description:
      'Política de foto de INE para proveedores generales en caseta (DISABLED, OPTIONAL, REQUIRED)',
    example: InePhotoPolicy.OPTIONAL,
  })
  @IsOptional()
  @IsEnum(InePhotoPolicy)
  generalProvidersInePolicy?: InePhotoPolicy;

  @ApiPropertyOptional({
    enum: InePhotoPolicy,
    description:
      'Política de foto de INE para visitas con pase en caseta (DISABLED, OPTIONAL, REQUIRED)',
    example: InePhotoPolicy.DISABLED,
  })
  @IsOptional()
  @IsEnum(InePhotoPolicy)
  visitorsInePolicy?: InePhotoPolicy;
}
