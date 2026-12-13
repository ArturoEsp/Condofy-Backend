import { ResidentEntity } from '../entities/resident.entity';
import { UserStatus } from '@/core/infrastructure/persistence/prisma/generated/enums';

export type CreateResident = Omit<
  ResidentEntity,
  | 'id'
  | 'createdAt'
  | 'updatedAt'
  | 'email'
  | 'role'
  | 'status'
  | 'canCreateVisits'
> & { userId: string; canCreateVisits?: boolean };

export type ResidentsStats = {
  totalResidents: number;
  activeResidents: number;
  primaryResidents: number;
  tenantsAndFamilyResidents: number;
};

export type ParamsFindMany = {
  size: number;
  page: number;
  fullText: string;
  condominiumId: string;
  houseId: string;
  status: UserStatus;
  orderBy: 'asc' | 'desc';
};

export default interface ResidentsRepository {
  create(data: CreateResident): Promise<ResidentEntity>;
  update(id: string, data: Partial<CreateResident>): Promise<ResidentEntity>;
  delete(id: string): Promise<void>;
  findOneById(id: string): Promise<ResidentEntity | null>;
  findOneByUserId(userId: string): Promise<ResidentEntity | null>;
  findManyByHouseId(houseId: string): Promise<ResidentEntity[]>;
  findMany(params: Partial<ParamsFindMany>): Promise<ResidentEntity[]>;
  count(params: Partial<ParamsFindMany>): Promise<number>;
  getStats(condominiumId: string): Promise<ResidentsStats>;
}
