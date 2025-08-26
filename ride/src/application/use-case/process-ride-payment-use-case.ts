import { Transaction } from '../../domain/entity/transaction';
import { inject } from '../../infra/di/registry';
import { PaymentGateway } from '../../infra/gateway/payment-gateway';
import { RideRepository } from '../../infra/repository/ride-repository';
import TransactionRepository from '../../infra/repository/transaction-repository';

type Input = {
  rideId: string;
  amount?: number;
};

type Output = {
  transactionId: string;
};

export class ProcessPaymentUseCase {
  @inject('transactionRepository')
  transactionRepository!: TransactionRepository;
  @inject('rideRepository')
  rideRepository!: RideRepository;

  async execute(input: Input): Promise<Output> {
    console.log('processPayment');
    let amount;
    if (!input.amount) {
      const ride = await this.rideRepository.get(input.rideId);
      if (!ride) throw new Error('Ride not found');
      amount = ride.getFare();
    } else {
      amount = input.amount;
    }
    const transaction = Transaction.create(input.rideId, amount);
    await this.transactionRepository.saveTransaction(transaction);
    return {
      transactionId: transaction.getTransactionId(),
    };
  }
}
