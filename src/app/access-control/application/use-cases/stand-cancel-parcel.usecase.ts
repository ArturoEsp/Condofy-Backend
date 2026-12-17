import { BadRequestException, Logger } from '@nestjs/common';
import ParcelDeliveryRepository from '../../domain/repositories/parcel-delivery.repository';
import ResidentsRepository from '@/app/residents/domain/repositories/residents.repository';
import { WebPushService } from '@/app/notifications/infrastructure/services/web-push.service';
import { ParcelDeliveryEntity } from '../../domain/entities/parcel-delivery.entity';
import { ParcelStatus } from '@/core/infrastructure/persistence/prisma/generated/client';
import { ParcelNotFoundException } from '../exceptions/parcel-not-found.exception';
import { ParcelInvalidStatusException } from '../exceptions/parcel-invalid-status.exception';

export interface StandCancelParcelCommand {
  condominiumId: string;
  parcelId: string;
  cancelledById: string;
  cancellationReason: string;
}

export class StandCancelParcelUseCase {
  private readonly logger = new Logger(StandCancelParcelUseCase.name);

  constructor(
    private readonly parcelDeliveryRepository: ParcelDeliveryRepository,
    private readonly residentsRepository: ResidentsRepository,
    private readonly webPushService: WebPushService,
  ) {}

  async execute(
    command: StandCancelParcelCommand,
  ): Promise<ParcelDeliveryEntity> {
    const trimmedReason = command.cancellationReason?.trim() ?? '';
    if (trimmedReason.length < 3) {
      throw new BadRequestException(
        'La justificación de cancelación debe tener al menos 3 caracteres.',
      );
    }

    const parcel = await this.parcelDeliveryRepository.findById(
      command.parcelId,
      command.condominiumId,
    );

    if (!parcel) {
      throw new ParcelNotFoundException('El paquete no fue encontrado.');
    }

    if (parcel.status !== ParcelStatus.IN_CUSTODY) {
      throw new ParcelInvalidStatusException(
        `El paquete no puede cancelarse. Estatus actual: ${parcel.status}.`,
      );
    }

    const cancelledParcel = await this.parcelDeliveryRepository.cancel({
      parcelId: parcel.id,
      condominiumId: command.condominiumId,
      cancelledById: command.cancelledById,
      cancellationReason: trimmedReason,
    });

    // Notificar por Web Push a los residentes de la casa originalmente asignada
    try {
      const residents = await this.residentsRepository.findManyByHouseId(
        parcel.houseId,
      );
      const userIds = residents
        .map((resident) => resident.userId)
        .filter(Boolean);

      if (userIds.length > 0) {
        const courierLabel =
          parcel.courier === 'OTHER'
            ? parcel.customCourier || 'Paquetería'
            : parcel.courier.replace(/_/g, ' ');

        const packagesText =
          (parcel.packageCount ?? 1) > 1
            ? ` (${parcel.packageCount} paquetes)`
            : '';

        await this.webPushService.sendNotificationToUsers(userIds, {
          title: '❌ Registro de paquete cancelado en caseta',
          body: `Se canceló el registro del paquete de ${courierLabel}${packagesText} asignado a tu domicilio. Motivo: ${trimmedReason}`,
          url: '/residente/mi-casa',
          tag: `parcel-cancelled-${parcel.id}`,
          data: {
            parcelId: parcel.id,
            status: ParcelStatus.CANCELLED,
            cancellationReason: trimmedReason,
          },
        });
      }
    } catch (error) {
      this.logger.error(
        `Error al enviar notificación push de cancelación de paquete (${parcel.id}):`,
        error,
      );
    }

    return cancelledParcel;
  }
}
