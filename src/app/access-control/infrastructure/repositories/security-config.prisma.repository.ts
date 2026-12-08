import { Injectable } from '@nestjs/common';
import { PrismaService } from '@/core/infrastructure/persistence/prisma/prisma.service';
import {
  InePhotoPolicy,
  SecurityConfigEntity,
} from '../../domain/entities/security-config.entity';
import {
  SecurityConfigRepository,
  UpsertSecurityConfigProps,
} from '../../domain/repositories/security-config.repository';

@Injectable()
export class SecurityConfigPrismaRepository implements SecurityConfigRepository {
  constructor(private readonly prismaService: PrismaService) {}

  async findByCondominiumId(
    condominiumId: string,
  ): Promise<SecurityConfigEntity | null> {
    const record =
      await this.prismaService.condominiumSecurityConfig.findUnique({
        where: { condominiumId },
      });

    return record ? this.mapToEntity(record) : null;
  }

  async upsertByCondominiumId(
    props: UpsertSecurityConfigProps,
  ): Promise<SecurityConfigEntity> {
    const record = await this.prismaService.condominiumSecurityConfig.upsert({
      where: { condominiumId: props.condominiumId },
      create: {
        condominiumId: props.condominiumId,
        generalProvidersInePolicy:
          props.generalProvidersInePolicy ?? InePhotoPolicy.OPTIONAL,
        visitorsInePolicy: props.visitorsInePolicy ?? InePhotoPolicy.DISABLED,
      },
      update: {
        ...(props.generalProvidersInePolicy !== undefined
          ? { generalProvidersInePolicy: props.generalProvidersInePolicy }
          : {}),
        ...(props.visitorsInePolicy !== undefined
          ? { visitorsInePolicy: props.visitorsInePolicy }
          : {}),
      },
    });

    return this.mapToEntity(record);
  }

  private mapToEntity(record: {
    id: string;
    condominiumId: string;
    generalProvidersInePolicy: InePhotoPolicy;
    visitorsInePolicy: InePhotoPolicy;
    createdAt: Date;
    updatedAt: Date;
  }): SecurityConfigEntity {
    return {
      id: record.id,
      condominiumId: record.condominiumId,
      generalProvidersInePolicy: record.generalProvidersInePolicy,
      visitorsInePolicy: record.visitorsInePolicy,
      createdAt: record.createdAt,
      updatedAt: record.updatedAt,
    };
  }
}
