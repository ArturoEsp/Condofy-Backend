import { ResidentHouse } from './resident-house';

export class HouseEntity {
  id: string;
  condominiumId: string;
  houseNumber: string;
  tower: string;
  residents: ResidentHouse[];
  maxUsersPerHouse?: number | null;
  createdAt: Date;
  updatedAt: Date;
}
