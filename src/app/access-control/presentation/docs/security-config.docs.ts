import { ApiEndpointProps } from '@/common/decorators/api-endpoint.decorator';
import { HttpStatus } from '@nestjs/common';
import { SecurityConfigResponse } from '../dtos/responses/security-config.response';

export const getSecurityConfig: ApiEndpointProps = {
  summary:
    'Obtener configuración de políticas de seguridad en caseta del condominio',
  status: HttpStatus.OK,
  withToken: true,
  serialization: SecurityConfigResponse,
  type: SecurityConfigResponse,
};

export const updateSecurityConfig: ApiEndpointProps = {
  summary:
    'Actualizar configuración de políticas de seguridad en caseta del condominio',
  status: HttpStatus.OK,
  withToken: true,
  serialization: SecurityConfigResponse,
  type: SecurityConfigResponse,
};
