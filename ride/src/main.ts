import { ProcessPaymentUseCase } from './application/use-case/process-ride-payment-use-case';
import { PgPromiseAdapter } from './infra/database/pg-promise';
import Registry from './infra/di/registry';
import { ExpressAdapter } from './infra/http/http-server';

import ORM from './infra/orm/ORM';
import { RabbitMQAdapter } from './infra/queue/queue';
import { PgPromiseRideRepository } from './infra/repository/pg-promise-ride-repository';
import { PgPromiseTransactionRepository } from './infra/repository/pg-promise-transaction-repository';

(async () => {
  const queue = new RabbitMQAdapter();
  await queue.connect();
  const connection = new PgPromiseAdapter();
  Registry.getInstance().provide('queue', queue);
  Registry.getInstance().provide('connection', new PgPromiseAdapter());
  Registry.getInstance().provide('orm', new ORM(connection));
  Registry.getInstance().provide(
    'transactionRepository',
    new PgPromiseTransactionRepository()
  );
  Registry.getInstance().provide(
    'rideRepository',
    new PgPromiseRideRepository(connection)
  );
  Registry.getInstance().provide('processPayment', new ProcessPaymentUseCase());
  queue.consume('rideCompleted.processPayment', async function (data: any) {
    await Registry.getInstance().inject('processPayment').execute(data);
  });
})();
