import UsersRepository from '@/app/users/domain/repositories/users.repository';
import UserSessionRepository from '@/app/auth/domain/repositories/user-session.repository';
import {
  UserRole,
  UserStatus,
} from '@/core/infrastructure/persistence/prisma/generated/enums';
import { ApplicationException } from '@/core/application/error/application.exception';

export class GuardNotFoundException extends ApplicationException {
  readonly codeError = 404;
  constructor(message = 'Guardia no encontrado en este condominio.') {
    super(message);
  }
}

export class InvalidGuardStatusTransitionException extends ApplicationException {
  readonly codeError = 400;
  constructor(message = 'Transición de estado inválida para el guardia.') {
    super(message);
  }
}

export class UpdateGuardStatusUseCase {
  constructor(
    private readonly usersRepository: UsersRepository,
    private readonly userSessionsRepository: UserSessionRepository,
  ) {}

  async execute(id: string, status: UserStatus, condominiumId: string) {
    const user = await this.usersRepository.findOneById(id);
    if (
      !user ||
      user.condominiumId !== condominiumId ||
      user.role !== UserRole.STAND
    ) {
      throw new GuardNotFoundException();
    }

    if (
      status === UserStatus.INACTIVE &&
      user.status !== UserStatus.SUSPENDED
    ) {
      throw new InvalidGuardStatusTransitionException(
        'Para ocultar un guardia primero debes suspenderlo.',
      );
    }

    if (status === UserStatus.PENDING) {
      throw new InvalidGuardStatusTransitionException(
        'No se puede cambiar un guardia al estado PENDING.',
      );
    }

    const updated = await this.usersRepository.update(id, {
      status,
    });

    if (status === UserStatus.SUSPENDED || status === UserStatus.INACTIVE) {
      await this.userSessionsRepository.deleteByUserId(id);
    }

    return updated;
  }
}
