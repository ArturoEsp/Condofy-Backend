import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

export class CreatePortalSessionDto {
  @ApiPropertyOptional({
    description: 'URL de retorno al salir del Stripe Customer Portal',
  })
  @IsOptional()
  @IsString()
  returnUrl?: string;
}
