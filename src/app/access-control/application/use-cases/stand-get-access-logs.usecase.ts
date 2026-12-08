import AccessLogsRepository, {
  ParamsFindAccessLogs,
  StandAccessLogsResult,
} from '../../domain/repositories/access-logs.repository';
import { AccessIdentificationStorageService } from '../../domain/services/access-identification-storage.service';

export class StandGetAccessLogsUseCase {
  constructor(
    private readonly accessLogsRepository: AccessLogsRepository,
    private readonly accessIdStorageService: AccessIdentificationStorageService,
  ) {}

  async execute(params: ParamsFindAccessLogs): Promise<StandAccessLogsResult> {
    const result = await this.accessLogsRepository.findTodayLogs(params);

    await Promise.all(
      result.logs.map(async (log) => {
        if (log.inePhotoKey) {
          log.inePhotoUrl =
            await this.accessIdStorageService.resolvePresignedUrl(
              log.inePhotoKey,
            );
        }
      }),
    );

    return result;
  }
}
