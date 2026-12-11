/** Whether the database answers (#173, D7: the health route). */
export abstract class DatabaseHealth {
  abstract reachable(): Promise<boolean>;
}
