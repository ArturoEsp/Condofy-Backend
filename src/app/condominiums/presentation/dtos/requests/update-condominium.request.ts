import { ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsInt,
  IsOptional,
  IsString,
  Max,
  Min,
  ValidateIf,
} from 'class-validator';

export class UpdateCondominiumRequest {
  @ApiPropertyOptional({ description: 'Nombre del condominio o residencial' })
  @IsString()
  @IsOptional()
  name?: string;

  @ApiPropertyOptional({
    description: 'Descripción o amenidades del residencial',
  })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiPropertyOptional({ description: 'Enlace a la ubicación en Google Maps' })
  @IsString()
  @IsOptional()
  googleMapsUrl?: string;

  @ApiPropertyOptional({ description: 'Dirección física completa' })
  @IsString()
  @IsOptional()
  address?: string;

  @ApiPropertyOptional({
    description: 'Teléfono de contacto de la administración',
  })
  @IsString()
  @IsOptional()
  contactPhone?: string;

  @ApiPropertyOptional({ description: 'Correo electrónico de contacto' })
  @IsString()
  @IsOptional()
  contactEmail?: string;

  @ApiPropertyOptional({
    description:
      'Máximo de usuarios registrados permitidos por casa (null para desactivar el límite)',
    example: 5,
    nullable: true,
  })
  @IsOptional()
  @ValidateIf((_, value) => value !== null)
  @IsInt({
    message: 'El máximo de usuarios por casa debe ser un número entero.',
  })
  @Min(1, {
    message: 'El máximo de usuarios por casa debe ser al menos 1.',
  })
  @Max(100, {
    message: 'El máximo de usuarios por casa no puede exceder 100.',
  })
  maxUsersPerHouse?: number | null;
}
