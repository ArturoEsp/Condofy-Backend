import { InePhotoPolicy } from '@/core/infrastructure/persistence/prisma/generated/enums';

export { InePhotoPolicy };

export interface SecurityConfigEntity {
  id?: string;
  condominiumId: string;
  generalProvidersInePolicy: InePhotoPolicy;
  visitorsInePolicy: InePhotoPolicy;
  createdAt?: Date;
  updatedAt?: Date;
}
