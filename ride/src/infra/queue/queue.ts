import amqp from 'amqplib';

export default interface Queue {
  connect(): Promise<void>;
  publish(event: string, data: any): Promise<void>;
  consume(event: string, callback: Function): Promise<void>;
  close(): Promise<void>;
}

export class RabbitMQAdapter implements Queue {
  connection: any;

  constructor() {}
  async connect(): Promise<void> {
    this.connection = await amqp.connect('amqp://localhost');
  }
  async publish(event: string, data: any): Promise<void> {
    const channel = await this.connection.createChannel();
    await channel.assertQueue(event);
    channel.sendToQueue(event, Buffer.from(JSON.stringify(data)));
  }
  async consume(event: string, callback: Function): Promise<void> {
    const channel = await this.connection.createChannel();
    channel.consume(event, async function (message: any) {
      const input = JSON.parse(message.content.toString());
      await callback(input);
      channel.ack(message);
    });
  }
  async close(): Promise<void> {
    if (this.connection) {
      await this.connection.close();
    }
  }
}
