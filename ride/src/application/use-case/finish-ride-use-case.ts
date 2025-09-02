import { RideStatusEnum } from '../../domain/entity/ride';
import { RideCompleted } from '../../domain/event/ride-completed';
import { inject } from '../../infra/di/registry';
import Mediator from '../../infra/mediator/mediator';
import Queue from '../../infra/queue/queue';

import { PositionRepository } from '../../infra/repository/position-repository';
import { RideRepository } from '../../infra/repository/ride-repository';
import { ProcessPaymentUseCase } from './process-ride-payment-use-case';

type Input = {
  rideId: string;
};

export class FinishRideUseCase {
  @inject('mediator')
  mediator!: Mediator;
  @inject('queue')
  queue!: Queue;

  constructor(
    private readonly rideRepository: RideRepository,
    private readonly positionRepository: PositionRepository
    // private readonly processRidePaymentUseCase: ProcessRidePaymentUseCase
  ) {}

  async execute(input: Input): Promise<void> {
    const ride = await this.rideRepository.get(input.rideId);
    if (!ride || ride.getStatus() !== RideStatusEnum.IN_PROGRESS)
      throw new Error('Invalid status to completing a ride');
    ride.register('rideCompleted', async (rideCompleted: RideCompleted) => {
      await this.queue.publish(rideCompleted.event, rideCompleted);
      await this.rideRepository.update(ride);
    });
    const positions = await this.positionRepository.listByRideId(
      ride.getRideId()
    );
    ride.finish(positions);
  }
}
