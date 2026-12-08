import ResidentsRepository from '../../domain/repositories/residents.repository';
import CondominiumsRepository from '@/app/condominiums/domain/repositories/condominiums.repository';
import { UserStatus } from '@/core/infrastructure/persistence/prisma/generated/enums';
import { HouseUserLimitExceededException } from '../exceptions/house-user-limit-exceeded.exception';

export class HouseUserLimitService {
  constructor(
    private readonly residentsRepository: ResidentsRepository,
    private readonly condominiumsRepository: CondominiumsRepository,
  ) {}

  async ensureCanRegisterInHouse(
    condominiumId: string,
    houseId: string,
  ): Promise<void> {
    const condominium =
      await this.condominiumsRepository.findOneById(condominiumId);

    const maxUsers = condominium?.maxUsersPerHouse;
    if (maxUsers === null || maxUsers === undefined) {
      return;
    }

    const currentUsersCount = await this.residentsRepository.count({
      condominiumId,
      houseId,
      status: UserStatus.ACTIVE,
    });

    if (currentUsersCount >= maxUsers) {
      throw new HouseUserLimitExceededException(maxUsers);
    }
  }
}
