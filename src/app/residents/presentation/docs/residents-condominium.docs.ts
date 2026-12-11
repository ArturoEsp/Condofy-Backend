import { ApiEndpointProps } from '@/common/decorators/api-endpoint.decorator';
import { HttpStatus } from '@nestjs/common';
import { ResidentResponse } from '../dtos/responses/resident.response';
import { ListResidentsResponse } from '../dtos/responses/list-residents.response';
import { ResidentsStatsResponse } from '../dtos/responses/residents-stats.response';
import { HouseResponse } from '@/app/houses/presentation/dtos/responses/house.response';

export const createResident: ApiEndpointProps = {
  summary: 'Crear un nuevo residente',
  status: HttpStatus.CREATED,
  withToken: true,
  serialization: ResidentResponse,
  type: ResidentResponse,
};

export const listResidents: ApiEndpointProps = {
  summary: 'Listar residentes',
  status: HttpStatus.OK,
  withToken: true,
  serialization: ListResidentsResponse,
  type: ListResidentsResponse,
};

export const getResidentsStats: ApiEndpointProps = {
  summary: 'Estadísticas globales de residentes del condominio',
  status: HttpStatus.OK,
  withToken: true,
  serialization: ResidentsStatsResponse,
  type: ResidentsStatsResponse,
};

export const getMyHouse: ApiEndpointProps = {
  summary: 'Obtener la casa asignada al residente autenticado',
  status: HttpStatus.OK,
  withToken: true,
  serialization: HouseResponse,
  type: HouseResponse,
};

export const sendResidentResetPassword: ApiEndpointProps = {
  summary:
    'Enviar enlace de restablecimiento de contraseña al correo del residente',
  status: HttpStatus.OK,
  withToken: true,
};

export const adminUpdateResidentPassword: ApiEndpointProps = {
  summary: 'Actualizar directamente la contraseña de un residente',
  status: HttpStatus.OK,
  withToken: true,
};

export const updateResident: ApiEndpointProps = {
  summary: 'Actualizar datos de un residente',
  status: HttpStatus.OK,
  withToken: true,
  serialization: ResidentResponse,
  type: ResidentResponse,
};
