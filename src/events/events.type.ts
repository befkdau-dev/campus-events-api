export const EVENT_CATEGORIES = ['technology', 'design', 'business'] as const;

export type EventCategory = (typeof EVENT_CATEGORIES)[number];

export interface Events {
  readonly id: number;
  title: string;
  description: string;
  location: string;
  eventDate: string;
  category: EventCategory;
  isPublished: boolean;
  organizerId: number;
}

export interface Paginated<T> {
  items: T[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}
