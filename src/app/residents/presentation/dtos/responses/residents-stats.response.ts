import { ApiProperty } from '@nestjs/swagger';
import { Expose } from 'class-transformer';

export class ResidentsStatsResponse {
  @ApiProperty({ description: 'Total de residentes registrados', example: 120 })
  @Expose()
  totalResidents: number;

  @ApiProperty({ description: 'Residentes con cuenta activa', example: 98 })
  @Expose()
  activeResidents: number;

  @ApiProperty({
    description: 'Residentes propietarios principales',
    example: 52,
  })
  @Expose()
  primaryResidents: number;

  @ApiProperty({
    description: 'Residentes inquilinos o familiares',
    example: 68,
  })
  @Expose()
  tenantsAndFamilyResidents: number;
}
