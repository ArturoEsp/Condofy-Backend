import { FatalErrorException } from '@/common/errors/fatal-message.error';
import HousesRepository, {
  HousesStats,
} from '../../domain/repositories/houses.repository';

export class GetHousesStatsUseCase {
  constructor(private readonly housesRepository: HousesRepository) {}

  async execute(condominiumId: string): Promise<HousesStats> {
    try {
      return await this.housesRepository.getStats(condominiumId);
    } catch {
      throw new FatalErrorException(
        'Error al obtener las estadísticas de las casas.',
      );
    }
  }
}
