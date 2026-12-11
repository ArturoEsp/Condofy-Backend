import { HttpStatus } from '@nestjs/common';

import { ApiEndpointProps } from '@/common/decorators/api-endpoint.decorator';
import { HouseResponse } from '../dtos/responses/house.response';
import { HousesStatsResponse } from '../dtos/responses/houses-stats.response';
import { ListHousesResponse } from '../dtos/responses/list-houses.response';

export const createHouse: ApiEndpointProps = {
  summary: 'Crear una nueva casa',
  status: HttpStatus.CREATED,
  withToken: true,
  serialization: HouseResponse,
  type: HouseResponse,
};

export const getHouses: ApiEndpointProps = {
  summary: 'Lista de casas',
  status: HttpStatus.OK,
  withToken: true,
  serialization: ListHousesResponse,
  type: ListHousesResponse,
};

export const getHousesStats: ApiEndpointProps = {
  summary: 'Estadísticas globales de casas del condominio',
  status: HttpStatus.OK,
  withToken: true,
  serialization: HousesStatsResponse,
  type: HousesStatsResponse,
};

export const updateHouse: ApiEndpointProps = {
  summary: 'Actualizar una casa',
  status: HttpStatus.OK,
  withToken: true,
  serialization: HouseResponse,
  type: HouseResponse,
};
