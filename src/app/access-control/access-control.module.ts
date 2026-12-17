import { Module } from '@nestjs/common';
import { CoreModule } from '@/core/core.module';
import { ResidentsModule } from '../residents/residents.module';
import { UsersModule } from '../users/users.module';
import { NotificationsModule } from '../notifications/notifications.module';
import { WebPushService } from '../notifications/infrastructure/services/web-push.service';
import { PROVIDES_NAMES } from '@/common/enums/provides-names.enums';

import { AccessAuthorizationsPrismaRepository } from './infrastructure/repositories/access-authorizations.prisma.repository';
import { VisitorsPrismaRepository } from './infrastructure/repositories/visitors.prisma.repository';
import { AccessLogsPrismaRepository } from './infrastructure/repositories/access-logs.prisma.repository';
import { ParcelDeliveryPrismaRepository } from './infrastructure/repositories/parcel-delivery.prisma.repository';

import { CreateAccessAuthorizationUseCase } from './application/use-cases/create-access-authorization.usecase';
import { ListHouseAccessAuthorizationsUseCase } from './application/use-cases/list-house-access-authorizations.usecase';
import { UpdateAccessAuthorizationUseCase } from './application/use-cases/update-access-authorization.usecase';
import { CreateVisitorUseCase } from './application/use-cases/create-visitor.usecase';
import { ListHouseVisitorsUseCase } from './application/use-cases/list-house-visitors.usecase';
import { UpdateVisitorUseCase } from './application/use-cases/update-visitor.usecase';
import { DeleteVisitorUseCase } from './application/use-cases/delete-visitor.usecase';
import { GetPublicPassUseCase } from './application/use-cases/get-public-pass.usecase';
import { StandRegisterAccessLogUseCase } from './application/use-cases/stand-register-access-log.usecase';
import { StandGetAccessLogsUseCase } from './application/use-cases/stand-get-access-logs.usecase';
import { StandGetDashboardStatsUseCase } from './application/use-cases/stand-get-dashboard-stats.usecase';
import { ListGuardsUseCase } from './application/use-cases/list-guards.usecase';
import { UpdateGuardStatusUseCase } from './application/use-cases/update-guard-status.usecase';
import { DeleteGuardUseCase } from './application/use-cases/delete-guard.usecase';
import { StandRegisterParcelUseCase } from './application/use-cases/stand-register-parcel.usecase';
import { StandDeliverParcelUseCase } from './application/use-cases/stand-deliver-parcel.usecase';
import { StandGetParcelsUseCase } from './application/use-cases/stand-get-parcels.usecase';
import { StandGetParcelStatsUseCase } from './application/use-cases/stand-get-parcel-stats.usecase';
import { StandNotifyParcelUseCase } from './application/use-cases/stand-notify-parcel.usecase';
import { StandCancelParcelUseCase } from './application/use-cases/stand-cancel-parcel.usecase';
import { ResidentGetParcelsUseCase } from './application/use-cases/resident-get-parcels.usecase';
import { ResidentCreateDeliveryPassUseCase } from './application/use-cases/resident-create-delivery-pass.usecase';
import { DeleteAccessAuthorizationUseCase } from './application/use-cases/delete-access-authorization.usecase';
import { ResidentGetAccessAuthorizationLogsUseCase } from './application/use-cases/resident-get-access-authorization-logs.usecase';
import { StandGetActiveEntriesUseCase } from './application/use-cases/stand-get-active-entries.usecase';
import { StandBatchExitUseCase } from './application/use-cases/stand-batch-exit.usecase';
import { StandRegisterGeneralProviderEntryUseCase } from './application/use-cases/stand-register-general-provider-entry.usecase';
import { StandRegisterGeneralProviderExitUseCase } from './application/use-cases/stand-register-general-provider-exit.usecase';
import { StandGetActiveGeneralProvidersUseCase } from './application/use-cases/stand-get-active-general-providers.usecase';
import { StandGetGeneralProvidersHistoryUseCase } from './application/use-cases/stand-get-general-providers-history.usecase';
import { ResidentGetActiveGeneralProvidersUseCase } from './application/use-cases/resident-get-active-general-providers.usecase';
import { GeneralProvidersPrismaRepository } from './infrastructure/repositories/general-providers.prisma.repository';
import { StandContactsPrismaRepository } from './infrastructure/repositories/stand-contacts.prisma.repository';
import { SecurityConfigPrismaRepository } from './infrastructure/repositories/security-config.prisma.repository';
import { UserSessionPrismaRepository } from '../auth/infrastructure/repositories/user-session.prisma.repository';
import { AccessIdentificationStorageHelper } from './infrastructure/services/access-identification-storage.helper';

import { CreateStandContactUseCase } from './application/use-cases/create-stand-contact.usecase';
import { ListStandContactsUseCase } from './application/use-cases/list-stand-contacts.usecase';
import { UpdateStandContactUseCase } from './application/use-cases/update-stand-contact.usecase';
import { DeleteStandContactUseCase } from './application/use-cases/delete-stand-contact.usecase';
import { GetSecurityReportUseCase } from './application/use-cases/get-security-report.usecase';
import { GetSecurityConfigUseCase } from './application/use-cases/get-security-config.usecase';
import { UpdateSecurityConfigUseCase } from './application/use-cases/update-security-config.usecase';

import { ResidentAccessControlController } from './presentation/controllers/resident-access-control.controller';
import { ResidentVisitorsController } from './presentation/controllers/resident-visitors.controller';
import { ResidentParcelsController } from './presentation/controllers/resident-parcels.controller';
import { PublicPassController } from './presentation/controllers/public-pass.controller';
import { StandAccessControlController } from './presentation/controllers/stand-access-control.controller';
import { AdminSecurityController } from './presentation/controllers/admin-security.controller';
import { AdminSecurityReportsController } from './presentation/controllers/admin-security-reports.controller';
import { StandGeneralProvidersController } from './presentation/controllers/stand-general-providers.controller';
import { ResidentGeneralProvidersController } from './presentation/controllers/resident-general-providers.controller';
import { StandContactsController } from './presentation/controllers/stand-contacts.controller';
import { SecurityConfigController } from './presentation/controllers/security-config.controller';
import { PrismaService } from '@/core/infrastructure/persistence/prisma/prisma.service';

@Module({
  imports: [CoreModule, ResidentsModule, UsersModule, NotificationsModule],
  providers: [
    {
      provide: PROVIDES_NAMES.AccessAuthorizationsRepository,
      useClass: AccessAuthorizationsPrismaRepository,
    },
    {
      provide: PROVIDES_NAMES.VisitorsRepository,
      useClass: VisitorsPrismaRepository,
    },
    {
      provide: PROVIDES_NAMES.AccessLogsRepository,
      useClass: AccessLogsPrismaRepository,
    },
    {
      provide: PROVIDES_NAMES.ParcelDeliveryRepository,
      useClass: ParcelDeliveryPrismaRepository,
    },
    {
      provide: PROVIDES_NAMES.GeneralProvidersRepository,
      useClass: GeneralProvidersPrismaRepository,
    },
    {
      provide: PROVIDES_NAMES.StandContactsRepository,
      useClass: StandContactsPrismaRepository,
    },
    {
      provide: PROVIDES_NAMES.SecurityConfigRepository,
      useClass: SecurityConfigPrismaRepository,
    },
    {
      provide: PROVIDES_NAMES.UserSessionsRepository,
      useClass: UserSessionPrismaRepository,
    },
    {
      provide: PROVIDES_NAMES.AccessIdentificationStorageService,
      useClass: AccessIdentificationStorageHelper,
    },
    {
      provide: CreateAccessAuthorizationUseCase,
      inject: [
        PROVIDES_NAMES.ResidentsRepository,
        PROVIDES_NAMES.VisitorsRepository,
        PROVIDES_NAMES.AccessAuthorizationsRepository,
      ],
      useFactory: (residentsRepo, visitorsRepo, accessAuthorizationsRepo) => {
        return new CreateAccessAuthorizationUseCase(
          residentsRepo,
          visitorsRepo,
          accessAuthorizationsRepo,
        );
      },
    },
    {
      provide: ListHouseAccessAuthorizationsUseCase,
      inject: [
        PROVIDES_NAMES.ResidentsRepository,
        PROVIDES_NAMES.AccessAuthorizationsRepository,
      ],
      useFactory: (residentsRepo, accessAuthorizationsRepo) => {
        return new ListHouseAccessAuthorizationsUseCase(
          residentsRepo,
          accessAuthorizationsRepo,
        );
      },
    },
    {
      provide: UpdateAccessAuthorizationUseCase,
      inject: [
        PROVIDES_NAMES.ResidentsRepository,
        PROVIDES_NAMES.AccessAuthorizationsRepository,
      ],
      useFactory: (residentsRepo, accessAuthorizationsRepo) => {
        return new UpdateAccessAuthorizationUseCase(
          residentsRepo,
          accessAuthorizationsRepo,
        );
      },
    },
    {
      provide: CreateVisitorUseCase,
      inject: [
        PROVIDES_NAMES.ResidentsRepository,
        PROVIDES_NAMES.VisitorsRepository,
      ],
      useFactory: (residentsRepo, visitorsRepo) => {
        return new CreateVisitorUseCase(residentsRepo, visitorsRepo);
      },
    },
    {
      provide: ListHouseVisitorsUseCase,
      inject: [
        PROVIDES_NAMES.ResidentsRepository,
        PROVIDES_NAMES.VisitorsRepository,
      ],
      useFactory: (residentsRepo, visitorsRepo) => {
        return new ListHouseVisitorsUseCase(residentsRepo, visitorsRepo);
      },
    },
    {
      provide: UpdateVisitorUseCase,
      inject: [
        PROVIDES_NAMES.ResidentsRepository,
        PROVIDES_NAMES.VisitorsRepository,
      ],
      useFactory: (residentsRepo, visitorsRepo) => {
        return new UpdateVisitorUseCase(residentsRepo, visitorsRepo);
      },
    },
    {
      provide: DeleteVisitorUseCase,
      inject: [
        PROVIDES_NAMES.ResidentsRepository,
        PROVIDES_NAMES.VisitorsRepository,
      ],
      useFactory: (residentsRepo, visitorsRepo) => {
        return new DeleteVisitorUseCase(residentsRepo, visitorsRepo);
      },
    },
    {
      provide: GetPublicPassUseCase,
      inject: [PROVIDES_NAMES.AccessAuthorizationsRepository],
      useFactory: (accessAuthorizationsRepo) => {
        return new GetPublicPassUseCase(accessAuthorizationsRepo);
      },
    },
    {
      provide: StandRegisterAccessLogUseCase,
      inject: [
        PROVIDES_NAMES.AccessAuthorizationsRepository,
        PROVIDES_NAMES.AccessLogsRepository,
        PROVIDES_NAMES.SecurityConfigRepository,
        PROVIDES_NAMES.AccessIdentificationStorageService,
        PROVIDES_NAMES.ResidentsRepository,
        WebPushService,
      ],
      useFactory: (
        accessAuthorizationsRepo,
        accessLogsRepo,
        securityConfigRepo,
        accessIdStorageService,
        residentsRepo,
        webPushService,
      ) => {
        return new StandRegisterAccessLogUseCase(
          accessAuthorizationsRepo,
          accessLogsRepo,
          securityConfigRepo,
          accessIdStorageService,
          residentsRepo,
          webPushService,
        );
      },
    },
    {
      provide: StandGetAccessLogsUseCase,
      inject: [
        PROVIDES_NAMES.AccessLogsRepository,
        PROVIDES_NAMES.AccessIdentificationStorageService,
      ],
      useFactory: (accessLogsRepo, accessIdStorageService) => {
        return new StandGetAccessLogsUseCase(
          accessLogsRepo,
          accessIdStorageService,
        );
      },
    },
    {
      provide: StandGetDashboardStatsUseCase,
      inject: [PROVIDES_NAMES.AccessLogsRepository],
      useFactory: (accessLogsRepo) => {
        return new StandGetDashboardStatsUseCase(accessLogsRepo);
      },
    },
    {
      provide: ListGuardsUseCase,
      inject: [PROVIDES_NAMES.UsersRepository],
      useFactory: (usersRepo) => {
        return new ListGuardsUseCase(usersRepo);
      },
    },
    {
      provide: UpdateGuardStatusUseCase,
      inject: [
        PROVIDES_NAMES.UsersRepository,
        PROVIDES_NAMES.UserSessionsRepository,
      ],
      useFactory: (usersRepo, userSessionsRepo) => {
        return new UpdateGuardStatusUseCase(usersRepo, userSessionsRepo);
      },
    },
    {
      provide: DeleteGuardUseCase,
      inject: [
        PROVIDES_NAMES.UsersRepository,
        PROVIDES_NAMES.UserSessionsRepository,
      ],
      useFactory: (usersRepo, userSessionsRepo) => {
        return new DeleteGuardUseCase(usersRepo, userSessionsRepo);
      },
    },
    {
      provide: StandRegisterParcelUseCase,
      inject: [
        PROVIDES_NAMES.ParcelDeliveryRepository,
        PROVIDES_NAMES.ResidentsRepository,
        WebPushService,
      ],
      useFactory: (parcelRepo, residentsRepo, webPushService) => {
        return new StandRegisterParcelUseCase(
          parcelRepo,
          residentsRepo,
          webPushService,
        );
      },
    },
    {
      provide: StandDeliverParcelUseCase,
      inject: [PROVIDES_NAMES.ParcelDeliveryRepository],
      useFactory: (parcelRepo) => {
        return new StandDeliverParcelUseCase(parcelRepo);
      },
    },
    {
      provide: StandGetParcelsUseCase,
      inject: [PROVIDES_NAMES.ParcelDeliveryRepository],
      useFactory: (parcelRepo) => {
        return new StandGetParcelsUseCase(parcelRepo);
      },
    },
    {
      provide: StandGetParcelStatsUseCase,
      inject: [PROVIDES_NAMES.ParcelDeliveryRepository],
      useFactory: (parcelRepo) => {
        return new StandGetParcelStatsUseCase(parcelRepo);
      },
    },
    {
      provide: StandNotifyParcelUseCase,
      inject: [
        PROVIDES_NAMES.ParcelDeliveryRepository,
        PROVIDES_NAMES.ResidentsRepository,
        WebPushService,
      ],
      useFactory: (parcelRepo, residentsRepo, webPushService) => {
        return new StandNotifyParcelUseCase(
          parcelRepo,
          residentsRepo,
          webPushService,
        );
      },
    },
    {
      provide: StandCancelParcelUseCase,
      inject: [
        PROVIDES_NAMES.ParcelDeliveryRepository,
        PROVIDES_NAMES.ResidentsRepository,
        WebPushService,
      ],
      useFactory: (parcelRepo, residentsRepo, webPushService) => {
        return new StandCancelParcelUseCase(
          parcelRepo,
          residentsRepo,
          webPushService,
        );
      },
    },
    {
      provide: ResidentGetParcelsUseCase,
      inject: [
        PROVIDES_NAMES.ResidentsRepository,
        PROVIDES_NAMES.ParcelDeliveryRepository,
      ],
      useFactory: (residentsRepo, parcelRepo) => {
        return new ResidentGetParcelsUseCase(residentsRepo, parcelRepo);
      },
    },
    {
      provide: ResidentCreateDeliveryPassUseCase,
      inject: [
        PROVIDES_NAMES.ResidentsRepository,
        PROVIDES_NAMES.VisitorsRepository,
        PROVIDES_NAMES.AccessAuthorizationsRepository,
      ],
      useFactory: (residentsRepo, visitorsRepo, accessAuthorizationsRepo) => {
        return new ResidentCreateDeliveryPassUseCase(
          residentsRepo,
          visitorsRepo,
          accessAuthorizationsRepo,
        );
      },
    },
    {
      provide: DeleteAccessAuthorizationUseCase,
      inject: [
        PROVIDES_NAMES.ResidentsRepository,
        PROVIDES_NAMES.AccessAuthorizationsRepository,
      ],
      useFactory: (residentsRepo, accessAuthorizationsRepo) => {
        return new DeleteAccessAuthorizationUseCase(
          residentsRepo,
          accessAuthorizationsRepo,
        );
      },
    },
    {
      provide: ResidentGetAccessAuthorizationLogsUseCase,
      inject: [
        PROVIDES_NAMES.ResidentsRepository,
        PROVIDES_NAMES.AccessAuthorizationsRepository,
        PROVIDES_NAMES.AccessLogsRepository,
      ],
      useFactory: (residentsRepo, accessAuthorizationsRepo, accessLogsRepo) => {
        return new ResidentGetAccessAuthorizationLogsUseCase(
          residentsRepo,
          accessAuthorizationsRepo,
          accessLogsRepo,
        );
      },
    },
    {
      provide: StandGetActiveEntriesUseCase,
      inject: [
        PROVIDES_NAMES.AccessLogsRepository,
        PROVIDES_NAMES.AccessIdentificationStorageService,
      ],
      useFactory: (accessLogsRepo, accessIdStorageService) => {
        return new StandGetActiveEntriesUseCase(
          accessLogsRepo,
          accessIdStorageService,
        );
      },
    },
    {
      provide: StandBatchExitUseCase,
      inject: [
        PROVIDES_NAMES.AccessAuthorizationsRepository,
        PROVIDES_NAMES.AccessLogsRepository,
      ],
      useFactory: (accessAuthorizationsRepo, accessLogsRepo) => {
        return new StandBatchExitUseCase(
          accessAuthorizationsRepo,
          accessLogsRepo,
        );
      },
    },
    {
      provide: StandRegisterGeneralProviderEntryUseCase,
      inject: [
        PROVIDES_NAMES.GeneralProvidersRepository,
        PROVIDES_NAMES.SecurityConfigRepository,
        PROVIDES_NAMES.AccessIdentificationStorageService,
        PrismaService,
        WebPushService,
      ],
      useFactory: (
        repo,
        securityConfigRepo,
        accessIdStorageService,
        prisma,
        webPush,
      ) => {
        return new StandRegisterGeneralProviderEntryUseCase(
          repo,
          securityConfigRepo,
          accessIdStorageService,
          prisma,
          webPush,
        );
      },
    },
    {
      provide: StandRegisterGeneralProviderExitUseCase,
      inject: [
        PROVIDES_NAMES.GeneralProvidersRepository,
        PROVIDES_NAMES.AccessIdentificationStorageService,
        PrismaService,
        WebPushService,
      ],
      useFactory: (repo, accessIdStorageService, prisma, webPush) => {
        return new StandRegisterGeneralProviderExitUseCase(
          repo,
          accessIdStorageService,
          prisma,
          webPush,
        );
      },
    },
    {
      provide: StandGetActiveGeneralProvidersUseCase,
      inject: [
        PROVIDES_NAMES.GeneralProvidersRepository,
        PROVIDES_NAMES.AccessIdentificationStorageService,
      ],
      useFactory: (repo, accessIdStorageService) => {
        return new StandGetActiveGeneralProvidersUseCase(
          repo,
          accessIdStorageService,
        );
      },
    },
    {
      provide: StandGetGeneralProvidersHistoryUseCase,
      inject: [
        PROVIDES_NAMES.GeneralProvidersRepository,
        PROVIDES_NAMES.AccessIdentificationStorageService,
      ],
      useFactory: (repo, accessIdStorageService) => {
        return new StandGetGeneralProvidersHistoryUseCase(
          repo,
          accessIdStorageService,
        );
      },
    },
    {
      provide: ResidentGetActiveGeneralProvidersUseCase,
      inject: [PROVIDES_NAMES.GeneralProvidersRepository],
      useFactory: (repo) => {
        return new ResidentGetActiveGeneralProvidersUseCase(repo);
      },
    },
    {
      provide: CreateStandContactUseCase,
      inject: [PROVIDES_NAMES.StandContactsRepository],
      useFactory: (repo) => new CreateStandContactUseCase(repo),
    },
    {
      provide: ListStandContactsUseCase,
      inject: [PROVIDES_NAMES.StandContactsRepository],
      useFactory: (repo) => new ListStandContactsUseCase(repo),
    },
    {
      provide: UpdateStandContactUseCase,
      inject: [PROVIDES_NAMES.StandContactsRepository],
      useFactory: (repo) => new UpdateStandContactUseCase(repo),
    },
    {
      provide: DeleteStandContactUseCase,
      inject: [PROVIDES_NAMES.StandContactsRepository],
      useFactory: (repo) => new DeleteStandContactUseCase(repo),
    },
    {
      provide: GetSecurityConfigUseCase,
      inject: [PROVIDES_NAMES.SecurityConfigRepository],
      useFactory: (repo) => new GetSecurityConfigUseCase(repo),
    },
    {
      provide: UpdateSecurityConfigUseCase,
      inject: [PROVIDES_NAMES.SecurityConfigRepository],
      useFactory: (repo) => new UpdateSecurityConfigUseCase(repo),
    },
    GetSecurityReportUseCase,
  ],
  controllers: [
    ResidentAccessControlController,
    ResidentVisitorsController,
    ResidentParcelsController,
    PublicPassController,
    StandAccessControlController,
    AdminSecurityController,
    AdminSecurityReportsController,
    StandGeneralProvidersController,
    ResidentGeneralProvidersController,
    StandContactsController,
    SecurityConfigController,
  ],
  exports: [
    PROVIDES_NAMES.AccessAuthorizationsRepository,
    PROVIDES_NAMES.VisitorsRepository,
    PROVIDES_NAMES.AccessLogsRepository,
    PROVIDES_NAMES.ParcelDeliveryRepository,
    PROVIDES_NAMES.GeneralProvidersRepository,
    PROVIDES_NAMES.StandContactsRepository,
    PROVIDES_NAMES.SecurityConfigRepository,
    PROVIDES_NAMES.AccessIdentificationStorageService,
    CreateAccessAuthorizationUseCase,
    ListHouseAccessAuthorizationsUseCase,
    UpdateAccessAuthorizationUseCase,
    CreateVisitorUseCase,
    ListHouseVisitorsUseCase,
    GetPublicPassUseCase,
    StandRegisterAccessLogUseCase,
    StandGetAccessLogsUseCase,
    StandGetDashboardStatsUseCase,
    ListGuardsUseCase,
    UpdateGuardStatusUseCase,
    DeleteGuardUseCase,
    StandRegisterParcelUseCase,
    StandDeliverParcelUseCase,
    StandGetParcelsUseCase,
    StandGetParcelStatsUseCase,
    StandNotifyParcelUseCase,
    StandCancelParcelUseCase,
    ResidentGetParcelsUseCase,
    ResidentCreateDeliveryPassUseCase,
    DeleteAccessAuthorizationUseCase,
    ResidentGetAccessAuthorizationLogsUseCase,
    StandGetActiveEntriesUseCase,
    StandBatchExitUseCase,
    StandRegisterGeneralProviderEntryUseCase,
    StandRegisterGeneralProviderExitUseCase,
    StandGetActiveGeneralProvidersUseCase,
    StandGetGeneralProvidersHistoryUseCase,
    ResidentGetActiveGeneralProvidersUseCase,
    CreateStandContactUseCase,
    ListStandContactsUseCase,
    UpdateStandContactUseCase,
    DeleteStandContactUseCase,
    GetSecurityReportUseCase,
  ],
})
export class AccessControlModule {}
