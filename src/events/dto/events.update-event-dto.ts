import { PartialType } from '@nestjs/swagger';
import { CreateEventDTO } from './events.create-event-dto.js';

export class UpdateEventDTO extends PartialType(CreateEventDTO) {}
