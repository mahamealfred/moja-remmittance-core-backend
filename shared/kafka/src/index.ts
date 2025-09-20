import { Kafka, Producer, Consumer, Admin, logLevel, Partitioners } from 'kafkajs';
export interface KafkaLogger {
  info: (message: string, meta?: any) => void;
  warn: (message: string, meta?: any) => void;
  error: (message: string, error?: Error | null, meta?: any) => void;
}

export function createKafkaLogger(serviceName: string): KafkaLogger {
  function sendLog(level: string, message: string, meta?: any, error?: Error | null) {
    const logEntry = {
      service: serviceName,
      level,
      message,
      error: error ? error.message : undefined,
      meta,
      timestamp: new Date().toISOString()
    };
    producer.send({
      topic: process.env.KAFKA_LOG_TOPIC || 'logs',
      messages: [{ value: JSON.stringify(logEntry) }]
    });
  }

  return {
    info: (message, meta) => sendLog('info', message, meta),
    warn: (message, meta) => sendLog('warn', message, meta),
    error: (message, error, meta) => sendLog('error', message, meta, error)
  };
}


const kafka = new Kafka({
  clientId: 'moja-remittance',
  brokers: [process.env.KAFKA_BROKER || 'localhost:9092'],
  retry: {
    initialRetryTime: 100,
    retries: 8
  }
});

export const producer: Producer = kafka.producer({ createPartitioner: Partitioners.LegacyPartitioner });
export const admin: Admin = kafka.admin();
export const createConsumer = (groupId: string): Consumer => kafka.consumer({ groupId });

export interface UserMessage {
  id: string;
  email: string;
  phoneNumber?: string;
  action: 'created' | 'updated' | 'deleted';
}

export interface TransactionMessage {
  id: string;
  type: 'transfer' | 'deposit' | 'withdrawal';
  amount: number;
  currency: string;
  senderId: string;
  receiverId: string;
  status: 'pending' | 'completed' | 'failed';
  timestamp: string;
}

export interface NotificationMessage {
  userId: string;
  type: 'email' | 'sms' | 'push';
  template: string;
  data: Record<string, any>;
}

export interface FXMessage {
  fromCurrency: string;
  toCurrency: string;
  rate: number;
  timestamp: string;
}

export const connectKafka = async (): Promise<void> => {
  await producer.connect();
  await admin.connect();
  console.log('Kafka connected successfully');
  // Create topics if they don't exist
  await admin.createTopics({
    topics: [
      { topic: 'user-events' },
      { topic: 'transaction-events' },
      { topic: 'notification-events' },
      { topic: 'fx-rate-updates' },
      { topic: 'compliance-checks' }
    ]
  });
};

export const disconnectKafka = async (): Promise<void> => {
  await producer.disconnect();
  await admin.disconnect();
};