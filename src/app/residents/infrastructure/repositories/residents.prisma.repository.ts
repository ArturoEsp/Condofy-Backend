import { PrismaService } from '@/core/infrastructure/persistence/prisma/prisma.service';
import { ResidentEntity } from '../../domain/entities/resident.entity';
import ResidentsRepository, {
  CreateResident,
  ParamsFindMany,
  ResidentsStats,
} from '../../domain/repositories/residents.repository';
import {
  ResidentType,
  UserStatus,
} from '@/core/infrastructure/persistence/prisma/generated/enums';
import { Injectable } from '@nestjs/common';
import { ResidentEntityMapper } from '../mappers/resident.mapper';

@Injectable()
export class ResidentsPrismaRepository implements ResidentsRepository {
  constructor(private readonly prismaService: PrismaService) {}

  async create(data: CreateResident): Promise<ResidentEntity> {
    const resident = await this.prismaService.residentProfile.create({
      data: {
        firstName: data.firstName,
        lastName: data.lastName,
        phone: data.phone,
        comments: data.comments,
        condominiumId: data.condominiumId,
        houseId: data.houseId,
        residentType: data.residentType,
        canCreateVisits: data.canCreateVisits ?? true,
        userId: data.userId,
      },
      include: { user: true, house: true },
    });

    return ResidentEntityMapper.toDomain(resident);
  }

  async update(
    id: string,
    data: Partial<CreateResident>,
  ): Promise<ResidentEntity> {
    const resident = await this.prismaService.residentProfile.update({
      where: { id },
      data: {
        ...data,
      },
      include: { user: true, house: true },
    });

    return ResidentEntityMapper.toDomain(resident);
  }

  async delete(id: string) {
    await this.prismaService.residentProfile.delete({ where: { id } });
  }

  async findOneById(id: string): Promise<ResidentEntity | null> {
    const resident = await this.prismaService.residentProfile.findUnique({
      where: { id },
      include: { user: true, house: true },
    });

    return resident ? ResidentEntityMapper.toDomain(resident) : null;
  }

  async findOneByUserId(userId: string): Promise<ResidentEntity | null> {
    const resident = await this.prismaService.residentProfile.findUnique({
      where: {
        userId,
      },
      include: { user: true, house: true },
    });

    return resident ? ResidentEntityMapper.toDomain(resident) : null;
  }

  async findManyByHouseId(houseId: string) {
    const residents = await this.prismaService.residentProfile.findMany({
      include: { user: true, house: true },
      where: { houseId },
    });

    return residents.map(ResidentEntityMapper.toDomain);
  }

  async findMany(params: Partial<ParamsFindMany>): Promise<ResidentEntity[]> {
    const { page, size, fullText, condominiumId, orderBy, houseId, status } =
      params;

    const residents = await this.prismaService.residentProfile.findMany({
      include: { user: true, house: true },
      where: {
        ...(condominiumId && { condominiumId }),
        ...(houseId && { houseId }),
        ...(status && { user: { status } }),
        ...(fullText && {
          OR: [
            { firstName: { contains: fullText, mode: 'insensitive' } },
            { lastName: { contains: fullText, mode: 'insensitive' } },
            { phone: { contains: fullText, mode: 'insensitive' } },
            { user: { email: { contains: fullText, mode: 'insensitive' } } },
            {
              house: {
                houseNumber: { contains: fullText, mode: 'insensitive' },
              },
            },
            { house: { tower: { contains: fullText, mode: 'insensitive' } } },
          ],
        }),
      },
      ...(orderBy && { orderBy: { createdAt: orderBy } }),
      ...(size && { take: size }),
      ...(page && { skip: (page - 1) * size }),
    });

    return residents.map(ResidentEntityMapper.toDomain);
  }

  async count(params: Partial<ParamsFindMany>) {
    const { fullText, condominiumId, houseId, status } = params;

    return await this.prismaService.residentProfile.count({
      where: {
        ...(condominiumId && { condominiumId }),
        ...(houseId && { houseId }),
        ...(status && { user: { status } }),
        ...(fullText && {
          OR: [
            { firstName: { contains: fullText, mode: 'insensitive' } },
            { lastName: { contains: fullText, mode: 'insensitive' } },
            { phone: { contains: fullText, mode: 'insensitive' } },
            { user: { email: { contains: fullText, mode: 'insensitive' } } },
            {
              house: {
                houseNumber: { contains: fullText, mode: 'insensitive' },
              },
            },
            { house: { tower: { contains: fullText, mode: 'insensitive' } } },
          ],
        }),
      },
    });
  }

  async getStats(condominiumId: string): Promise<ResidentsStats> {
    const [
      totalResidents,
      activeResidents,
      primaryResidents,
      tenantsAndFamilyResidents,
    ] = await Promise.all([
      this.prismaService.residentProfile.count({
        where: { condominiumId },
      }),
      this.prismaService.residentProfile.count({
        where: {
          condominiumId,
          user: { status: UserStatus.ACTIVE },
        },
      }),
      this.prismaService.residentProfile.count({
        where: {
          condominiumId,
          residentType: ResidentType.PRIMARY,
        },
      }),
      this.prismaService.residentProfile.count({
        where: {
          condominiumId,
          residentType: {
            in: [ResidentType.TENANT, ResidentType.FAMILY_MEMBER],
          },
        },
      }),
    ]);

    return {
      totalResidents,
      activeResidents,
      primaryResidents,
      tenantsAndFamilyResidents,
    };
  }
}
