import { FatalErrorException } from '@/common/errors/fatal-message.error';
import ResidentsRepository, {
  ResidentsStats,
} from '../../domain/repositories/residents.repository';

export class GetResidentsStatsUseCase {
  constructor(private readonly residentsRepository: ResidentsRepository) {}

  async execute(condominiumId: string): Promise<ResidentsStats> {
    try {
      return await this.residentsRepository.getStats(condominiumId);
    } catch {
      throw new FatalErrorException(
        'Error al obtener las estadísticas de los residentes.',
      );
    }
  }
}
