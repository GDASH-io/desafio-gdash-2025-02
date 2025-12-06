import { DomainEvent } from '@/core/events/domain-event';

export interface DomainEventHandler<T extends DomainEvent = any> {
  setupSubscriptions(): void;
  handle(event: T): Promise<void> | void;
}
