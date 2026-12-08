export abstract class AccessIdentificationStorageService {
  abstract validateInePhotoKey(
    condominiumId: string,
    inePhotoKey?: string | null,
  ): string | undefined;

  abstract resolvePresignedUrl(
    inePhotoKey?: string | null,
    expiresInSeconds?: number,
  ): Promise<string | undefined>;
}
