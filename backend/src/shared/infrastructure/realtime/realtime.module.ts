import { Global, Module } from "@nestjs/common";
import {
  RealtimeChannelRegistry,
  RealtimePublisher,
  RealtimeSessions,
} from "../../application/realtime";
import { SocketIoRealtime } from "./socket-io-realtime";

/**
 * The realtime transport (M20). Global, so every context publishes through
 * RealtimePublisher and registers its channels; RealtimeAuthenticator comes
 * from identity-access (global).
 */
@Global()
@Module({
  providers: [
    SocketIoRealtime,
    RealtimeChannelRegistry,
    { provide: RealtimePublisher, useExisting: SocketIoRealtime },
    { provide: RealtimeSessions, useExisting: SocketIoRealtime },
  ],
  exports: [RealtimePublisher, RealtimeChannelRegistry, RealtimeSessions],
})
export class RealtimeModule {}
