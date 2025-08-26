export class RideCompleted {
  event = 'rideCompleted';

  constructor(readonly rideId: string) {}
}
