import { Inject, Injectable, NotFoundException } from '@nestjs/common';

import type { Events, Paginated } from './events.type.js';

import { EVENT_REPOSITORY } from './events.token.js';
import type { EventRepository } from './events.repository.js';

import { CreateEventDTO } from './dto/events.create-event-dto.js';
import { FilterEventDTO } from './dto/events.filter-events-dto.js';
import { UpdateEventDTO } from './dto/events.update-event-dto.js';

import { EventPolicy } from './event.policy.js';
import type { AuthenticatedUser } from '../common/interfaces/authenticated-user.interface.js';

@Injectable()
export class EventsService {
  constructor(
    @Inject(EVENT_REPOSITORY)
    private readonly repo: EventRepository,

    private readonly eventPolicy: EventPolicy,
  ) {}

  findAll(filters: FilterEventDTO = {}): Paginated<Events> {
    const {
      eventDate,
      category,
      location,
      isPublished,
      search,
      sortBy,
      order,
      page = 1,
      limit = 5,
    } = filters;

    const filtered = this.repo.all().filter((event) => {
      if (
        eventDate &&
        !new Date(event.eventDate)
          .toISOString()
          .startsWith(eventDate.split('T')[0])
      ) {
        return false;
      }

      if (category && event.category !== category) {
        return false;
      }

      if (
        location &&
        !event.location.toLowerCase().includes(location.toLowerCase())
      ) {
        return false;
      }

      if (isPublished !== undefined && event.isPublished !== isPublished) {
        return false;
      }

      if (search && !event.title.toLowerCase().includes(search.toLowerCase())) {
        return false;
      }

      return true;
    });

    const direction = order === 'desc' ? -1 : 1;

    const sorted = [...filtered].sort((a, b) => {
      const result =
        sortBy === 'title'
          ? a.title.localeCompare(b.title)
          : new Date(a.eventDate).getTime() - new Date(b.eventDate).getTime();

      return result * direction;
    });

    const offset = (page - 1) * limit;
    const items = sorted.slice(offset, offset + limit);

    return {
      items,
      page,
      limit,
      total: sorted.length,
      totalPages: Math.ceil(sorted.length / limit),
    };
  }

  findOne(id: number): Events {
    const hit = this.repo.byId(id);

    if (!hit) {
      throw new NotFoundException(`Event with id ${id} not found`);
    }

    return hit;
  }

  create(dto: CreateEventDTO, user: AuthenticatedUser): Events {
    const id = Math.max(0, ...this.repo.all().map((r) => r.id)) + 1;

    return this.repo.save({
      ...dto,
      id,
      organizerId: user.id,
      isPublished: dto.isPublished ?? false,
    });
  }

  update(id: number, dto: UpdateEventDTO, user: AuthenticatedUser): Events {
    // 1. Find the event
    const event = this.findOne(id);

    // 2. Check authorization
    this.eventPolicy.authorizeUpdate(user, event);

    // 3. Update only permitted fields
    Object.assign(event, dto);

    // 4. Return updated event
    return event;
  }
}
