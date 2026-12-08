import {
  InePhotoPolicy,
  SecurityConfigEntity,
} from '../entities/security-config.entity';

export interface UpsertSecurityConfigProps {
  condominiumId: string;
  generalProvidersInePolicy?: InePhotoPolicy;
  visitorsInePolicy?: InePhotoPolicy;
}

export abstract class SecurityConfigRepository {
  abstract findByCondominiumId(
    condominiumId: string,
  ): Promise<SecurityConfigEntity | null>;
  abstract upsertByCondominiumId(
    props: UpsertSecurityConfigProps,
  ): Promise<SecurityConfigEntity>;
}
