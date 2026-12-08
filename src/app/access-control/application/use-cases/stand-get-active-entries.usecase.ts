import AccessLogsRepository, {
  ActiveEntryItemEntity,
} from '../../domain/repositories/access-logs.repository';
import { AccessIdentificationStorageService } from '../../domain/services/access-identification-storage.service';

export class StandGetActiveEntriesUseCase {
  constructor(
    private readonly accessLogsRepository: AccessLogsRepository,
    private readonly accessIdStorageService: AccessIdentificationStorageService,
  ) {}

  async execute(
    condominiumId: string,
    search?: string,
  ): Promise<ActiveEntryItemEntity[]> {
    const entries = await this.accessLogsRepository.findActiveEntries(
      condominiumId,
      search,
    );

    await Promise.all(
      entries.map(async (entry) => {
        if (entry.inePhotoKey) {
          entry.inePhotoUrl =
            await this.accessIdStorageService.resolvePresignedUrl(
              entry.inePhotoKey,
            );
        }
      }),
    );

    return entries;
  }
}
