import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Expose } from 'class-transformer';
import { InePhotoPolicy } from '@/core/infrastructure/persistence/prisma/generated/enums';

export class SecurityConfigResponse {
  @ApiProperty({
    enum: InePhotoPolicy,
    example: InePhotoPolicy.OPTIONAL,
    description: 'Política de foto INE para proveedores generales',
  })
  @Expose()
  generalProvidersInePolicy: InePhotoPolicy;

  @ApiProperty({
    enum: InePhotoPolicy,
    example: InePhotoPolicy.DISABLED,
    description: 'Política de foto INE para visitas con pase',
  })
  @Expose()
  visitorsInePolicy: InePhotoPolicy;

  @ApiPropertyOptional({ example: '2026-12-07T10:45:00.000Z' })
  @Expose()
  updatedAt?: Date;
}
