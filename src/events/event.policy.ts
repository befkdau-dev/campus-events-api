import { Injectable, ForbiddenException } from '@nestjs/common';

import { Role } from '../common/enums/roles.enum.js';

import type { AuthenticatedUser } from '../common/interfaces/authenticated-user.interface.js';

import type { Events } from './events.type.js';

@Injectable()
export class EventPolicy {
  canUpdate(user: AuthenticatedUser, event: Events): boolean {
    if (user.roles.includes(Role.Admin)) {
      return true;
    }
    if (user.roles.includes(Role.Organizer)) {
      return event.organizerId === user.id;
    }
    return false;
  }

  authorizeUpdate(user: AuthenticatedUser, event: Events): void {
    if (!this.canUpdate(user, event)) {
      throw new ForbiddenException('You are not allowed to update this event.');
    }
  }
}
