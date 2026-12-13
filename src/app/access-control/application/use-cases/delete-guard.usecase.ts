import UsersRepository from '@/app/users/domain/repositories/users.repository';
import UserSessionRepository from '@/app/auth/domain/repositories/user-session.repository';
import {
  UserRole,
  UserStatus,
} from '@/core/infrastructure/persistence/prisma/generated/enums';
import {
  GuardNotFoundException,
  InvalidGuardStatusTransitionException,
} from './update-guard-status.usecase';

export class DeleteGuardUseCase {
  constructor(
    private readonly usersRepository: UsersRepository,
    private readonly userSessionsRepository: UserSessionRepository,
  ) {}

  async execute(id: string, condominiumId: string) {
    const user = await this.usersRepository.findOneById(id);
    if (
      !user ||
      user.condominiumId !== condominiumId ||
      user.role !== UserRole.STAND
    ) {
      throw new GuardNotFoundException();
    }

    if (user.status !== UserStatus.SUSPENDED) {
      throw new InvalidGuardStatusTransitionException(
        'Para ocultar un guardia primero debes suspenderlo.',
      );
    }

    await this.usersRepository.update(id, { status: UserStatus.INACTIVE });
    await this.userSessionsRepository.deleteByUserId(id);

    return {
      success: true,
      message: 'Guardia ocultado exitosamente',
    };
  }
}
