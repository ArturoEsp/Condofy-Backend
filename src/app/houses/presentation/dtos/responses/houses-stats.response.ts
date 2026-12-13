import { ApiProperty } from '@nestjs/swagger';
import { Expose } from 'class-transformer';

export class HousesStatsResponse {
  @ApiProperty({ description: 'Total de viviendas registradas', example: 50 })
  @Expose()
  totalHouses: number;

  @ApiProperty({
    description: 'Viviendas con al menos un residente',
    example: 42,
  })
  @Expose()
  occupiedHouses: number;

  @ApiProperty({
    description: 'Viviendas sin residentes asignados',
    example: 8,
  })
  @Expose()
  emptyHouses: number;

  @ApiProperty({
    description: 'Total de habitantes registrados en las viviendas',
    example: 118,
  })
  @Expose()
  totalResidents: number;
}
