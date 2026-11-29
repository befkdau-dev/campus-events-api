import { Module } from '@nestjs/common';

import { EventsController } from './events.controller.js';
import { EventsService } from './events.service.js';

import { EVENT_REPOSITORY } from './events.token.js';
import { InMemoryEventRepository } from './events.repository.js';

import { EventPolicy } from './event.policy.js';

import { RolesGuard } from '../common/guards/role.guard.js';

@Module({
  controllers: [EventsController],

  providers: [
    EventsService,
    EventPolicy,

    {
      provide: EVENT_REPOSITORY,
      useClass: InMemoryEventRepository,
    },

    RolesGuard,
  ],

  exports: [EventsService],
})
export class EventsModule {}
