import { BadRequestException } from '@nestjs/common';
import {
  CourierCompany,
  ParcelStatus,
} from '@/core/infrastructure/persistence/prisma/generated/client';
import { ParcelDeliveryEntity } from '../../domain/entities/parcel-delivery.entity';
import ParcelDeliveryRepository from '../../domain/repositories/parcel-delivery.repository';
import ResidentsRepository from '@/app/residents/domain/repositories/residents.repository';
import { WebPushService } from '@/app/notifications/infrastructure/services/web-push.service';
import { ParcelInvalidStatusException } from '../exceptions/parcel-invalid-status.exception';
import { ParcelNotFoundException } from '../exceptions/parcel-not-found.exception';
import { StandCancelParcelUseCase } from './stand-cancel-parcel.usecase';

describe('StandCancelParcelUseCase', () => {
  let parcelRepo: jest.Mocked<ParcelDeliveryRepository>;
  let residentsRepo: jest.Mocked<
    Pick<ResidentsRepository, 'findManyByHouseId'>
  >;
  let webPushService: jest.Mocked<
    Pick<WebPushService, 'sendNotificationToUsers'>
  >;
  let useCase: StandCancelParcelUseCase;

  const baseParcel = new ParcelDeliveryEntity({
    id: 'parcel-1',
    condominiumId: 'condo-1',
    houseId: 'house-1',
    courier: CourierCompany.AMAZON,
    packageCount: 2,
    pickupCode: '4829',
    status: ParcelStatus.IN_CUSTODY,
    receivedAt: new Date('2026-12-17T12:00:00.000Z'),
    receivedById: 'guard-1',
    notificationSent: true,
    createdAt: new Date('2026-12-17T12:00:00.000Z'),
    updatedAt: new Date('2026-12-17T12:00:00.000Z'),
  });

  beforeEach(() => {
    parcelRepo = {
      create: jest.fn(),
      findById: jest.fn(),
      findByPickupCode: jest.fn(),
      deliver: jest.fn(),
      cancel: jest.fn(),
      markNotified: jest.fn(),
      findParcels: jest.fn(),
      getStats: jest.fn(),
    };
    residentsRepo = {
      findManyByHouseId: jest.fn(),
    };
    webPushService = {
      sendNotificationToUsers: jest.fn(),
    };

    useCase = new StandCancelParcelUseCase(
      parcelRepo,
      residentsRepo as unknown as ResidentsRepository,
      webPushService as unknown as WebPushService,
    );
  });

  it('cancels an IN_CUSTODY parcel, trims the reason, and sends push notification to house residents', async () => {
    const cancelledParcel = new ParcelDeliveryEntity({
      ...baseParcel,
      status: ParcelStatus.CANCELLED,
      cancelledAt: new Date('2026-12-17T12:15:00.000Z'),
      cancelledById: 'guard-2',
      cancellationReason: 'Se asignó por error a Casa 1 en lugar de Casa 10',
    });

    parcelRepo.findById.mockResolvedValue(baseParcel);
    parcelRepo.cancel.mockResolvedValue(cancelledParcel);
    residentsRepo.findManyByHouseId.mockResolvedValue([
      { userId: 'user-1' } as any,
      { userId: 'user-2' } as any,
    ]);
    webPushService.sendNotificationToUsers.mockResolvedValue();

    const result = await useCase.execute({
      condominiumId: 'condo-1',
      parcelId: 'parcel-1',
      cancelledById: 'guard-2',
      cancellationReason:
        '  Se asignó por error a Casa 1 en lugar de Casa 10  ',
    });

    expect(parcelRepo.cancel).toHaveBeenCalledWith({
      parcelId: 'parcel-1',
      condominiumId: 'condo-1',
      cancelledById: 'guard-2',
      cancellationReason: 'Se asignó por error a Casa 1 en lugar de Casa 10',
    });
    expect(webPushService.sendNotificationToUsers).toHaveBeenCalledWith(
      ['user-1', 'user-2'],
      expect.objectContaining({
        title: expect.stringContaining('cancelado'),
        body: expect.stringContaining(
          'Se asignó por error a Casa 1 en lugar de Casa 10',
        ),
        url: '/residente/mi-casa',
        tag: 'parcel-cancelled-parcel-1',
      }),
    );
    expect(result.status).toBe(ParcelStatus.CANCELLED);
  });

  it('does not fail cancellation if web push throws an error', async () => {
    const cancelledParcel = new ParcelDeliveryEntity({
      ...baseParcel,
      status: ParcelStatus.CANCELLED,
      cancellationReason: 'Error de captura',
    });

    parcelRepo.findById.mockResolvedValue(baseParcel);
    parcelRepo.cancel.mockResolvedValue(cancelledParcel);
    residentsRepo.findManyByHouseId.mockResolvedValue([
      { userId: 'user-1' } as any,
    ]);
    webPushService.sendNotificationToUsers.mockRejectedValue(
      new Error('VAPID failed'),
    );

    const result = await useCase.execute({
      condominiumId: 'condo-1',
      parcelId: 'parcel-1',
      cancelledById: 'guard-2',
      cancellationReason: 'Error de captura',
    });

    expect(result).toBe(cancelledParcel);
  });

  it('throws BadRequestException when justification is blank or too short', async () => {
    await expect(
      useCase.execute({
        condominiumId: 'condo-1',
        parcelId: 'parcel-1',
        cancelledById: 'guard-2',
        cancellationReason: '  ab  ',
      }),
    ).rejects.toThrow(BadRequestException);

    expect(parcelRepo.findById).not.toHaveBeenCalled();
  });

  it('throws ParcelNotFoundException when parcel does not exist', async () => {
    parcelRepo.findById.mockResolvedValue(null);

    await expect(
      useCase.execute({
        condominiumId: 'condo-1',
        parcelId: 'missing',
        cancelledById: 'guard-2',
        cancellationReason: 'Error de captura',
      }),
    ).rejects.toThrow(ParcelNotFoundException);
  });

  it('throws ParcelInvalidStatusException when parcel is not IN_CUSTODY', async () => {
    parcelRepo.findById.mockResolvedValue(
      new ParcelDeliveryEntity({
        ...baseParcel,
        status: ParcelStatus.DELIVERED,
      }),
    );

    await expect(
      useCase.execute({
        condominiumId: 'condo-1',
        parcelId: 'parcel-1',
        cancelledById: 'guard-2',
        cancellationReason: 'Error de captura',
      }),
    ).rejects.toThrow(ParcelInvalidStatusException);
  });
});
