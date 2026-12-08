import { ApplicationException } from '@/core/application/error/application.exception';

export class HouseUserLimitExceededException extends ApplicationException {
  readonly codeError = 400;

  constructor(maxUsers: number) {
    super(
      `Esta casa ya alcanzó el límite máximo de ${maxUsers} ${
        maxUsers === 1 ? 'usuario activo' : 'usuarios activos'
      }.`,
    );
  }
}
