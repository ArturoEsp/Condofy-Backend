import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsNotEmpty, IsString, MaxLength, MinLength } from 'class-validator';

export class CancelParcelRequest {
  @ApiProperty({
    description:
      'Justificación obligatoria de la cancelación del paquete en custodia',
    example: 'Se registró erróneamente a Casa 12, corresponde a Casa 21.',
    minLength: 3,
    maxLength: 500,
  })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @IsNotEmpty({
    message: 'La justificación de cancelación es obligatoria.',
  })
  @MinLength(3, {
    message: 'La justificación debe tener al menos 3 caracteres.',
  })
  @MaxLength(500, {
    message: 'La justificación no puede exceder los 500 caracteres.',
  })
  cancellationReason: string;
}
