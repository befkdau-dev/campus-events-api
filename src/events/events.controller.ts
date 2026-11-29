import {
  Controller,
  Get,
  HttpCode,
  Param,
  ParseIntPipe,
  Query,
  Post,
  Body,
  UseGuards,
  UseInterceptors,
  Patch,
  Req,
} from '@nestjs/common';

import type { Request } from 'express';

import { ApiTags, ApiOperation, ApiResponse, ApiParam } from '@nestjs/swagger';

import { AuthGuard } from '@nestjs/passport';

import { EventsService } from './events.service.js';

import type { Events, Paginated } from './events.type.js';

import { CreateEventDTO } from './dto/events.create-event-dto.js';
import { FilterEventDTO } from './dto/events.filter-events-dto.js';
import { UpdateEventDTO } from './dto/events.update-event-dto.js';

import { RolesGuard } from '../common/guards/role.guard.js';
import { Role } from '../common/enums/roles.enum.js';
import { Roles } from '../common/decorators/roles.decorater.js';

import { TimingInterceptor } from '../common/timing/timing.interceptor.js';

import type { AuthenticatedUser } from '../common/interfaces/authenticated-user.interface.js';

interface AuthenticatedRequest extends Request {
  user: AuthenticatedUser;
}

@ApiTags('events')
@UseInterceptors(TimingInterceptor)
@UseGuards(AuthGuard('jwt'), RolesGuard)
@Controller('events')
export class EventsController {
  constructor(private readonly event: EventsService) {}

  @Get()
  @Roles(Role.Admin, Role.Student)
  @ApiOperation({
    summary: 'Get all campus events with optional filters',
  })
  @ApiResponse({
    status: 200,
    description: 'Paginated list of events returned.',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized: Missing or invalid JWT.',
  })
  findAll(@Query() filter: FilterEventDTO): Paginated<Events> {
    return this.event.findAll(filter);
  }

  @Get(':id')
  @Roles(Role.Admin, Role.Student)
  @ApiOperation({
    summary: 'Get a single event by ID',
  })
  @ApiParam({
    name: 'id',
    type: Number,
    description: 'Unique event ID',
    example: 1,
  })
  @ApiResponse({
    status: 200,
    description: 'Event details returned.',
  })
  @ApiResponse({
    status: 404,
    description: 'Event not found.',
  })
  findOne(@Param('id', ParseIntPipe) id: number): Events {
    return this.event.findOne(id);
  }

  @HttpCode(201)
  @Post()
  @Roles(Role.Admin)
  @ApiOperation({
    summary: 'Create a new campus event (Admin only)',
  })
  @ApiResponse({
    status: 201,
    description: 'Event successfully created.',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden: Requires Admin role.',
  })
  create(
    @Body() dto: CreateEventDTO,
    @Req() req: AuthenticatedRequest,
  ): Events {
    return this.event.create(dto, req.user);
  }

  @Patch(':id')
  @Roles(Role.Admin, Role.Organizer)
  @ApiOperation({
    summary: 'Update an event (Admin or owning Organizer)',
  })
  @ApiParam({
    name: 'id',
    type: Number,
    description: 'Unique event ID',
    example: 1,
  })
  @ApiResponse({
    status: 200,
    description: 'Event successfully updated.',
  })
  @ApiResponse({
    status: 400,
    description: 'Validation failed.',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized: Invalid or missing JWT.',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden: Insufficient permissions or not the event owner.',
  })
  @ApiResponse({
    status: 404,
    description: 'Event not found.',
  })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateEventDTO,
    @Req() req: AuthenticatedRequest,
  ): Events {
    return this.event.update(id, dto, req.user);
  }
}
