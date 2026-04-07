import { useState } from 'react';
import { useFileTransfer, createClient } from '@/hooks/useFileTransfer';
import { ClientNode } from '@/types/transfer';
import NetworkTopology from '@/components/NetworkTopology';
import ClientManager from '@/components/ClientManager';
import SenderPanel from '@/components/SenderPanel';
import TransferQueue from '@/components/TransferQueue';
import TransferLog from '@/components/TransferLog';
import TransferStats from '@/components/TransferStats';
import { Network } from 'lucide-react';

const INITIAL_CLIENTS: ClientNode[] = [
  createClient('CLIENT-A'),
  createClient('CLIENT-B'),
  createClient('CLIENT-C'),
];

let clientCounter = 4; // D, E, F...

export default function Index() {
  const [clients, setClients] = useState<ClientNode[]>(INITIAL_CLIENTS);
  const { transfers, logs, activeRoutes, startTransfer } = useFileTransfer();

  // Track which clients are currently busy (sender side)
  const busyClients = new Set(
    transfers
      .filter(t => t.status !== 'completed' && t.status !== 'failed')
      .map(t => t.sender)
  );

  const addClient = () => {
    const letter = String.fromCharCode(64 + clientCounter); // D, E, F...
    clientCounter++;
    setClients(prev => [...prev, createClient(`CLIENT-${letter}`)]);
  };

  const removeClient = (id: string) => {
    if (clients.length <= 2) return;
    setClients(prev => prev.filter(c => c.id !== id));
  };

  return (
    <div className="min-h-screen bg-background p-3 md:p-5">
      <div className="max-w-7xl mx-auto space-y-4">
        {/* Header */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-primary/10 border border-primary/30 flex items-center justify-center glow-primary">
            <Network className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h1 className="text-lg font-mono font-bold text-foreground">NetTransfer Protocol Simulator</h1>
            <p className="text-[11px] font-mono text-muted-foreground">
              Multi-Client TCP/IP File Transfer • Star Topology • Client → Server → Client
            </p>
          </div>
          <div className="ml-auto flex items-center gap-2">
            <span className={`w-2 h-2 rounded-full ${activeRoutes.length > 0 ? 'bg-warning animate-pulse-glow' : 'bg-accent'}`} />
            <span className="text-xs font-mono text-muted-foreground">
              {activeRoutes.length > 0 ? `${activeRoutes.length} ACTIVE` : 'READY'}
            </span>
          </div>
        </div>

        {/* Stats */}
        <TransferStats transfers={transfers} clientCount={clients.length} />

        {/* Client Manager */}
        <ClientManager clients={clients} onAdd={addClient} onRemove={removeClient} />

        {/* Network Visualization */}
        <NetworkTopology clients={clients} activeRoutes={activeRoutes} />

        {/* Main panels */}
        <div className="grid md:grid-cols-2 gap-4">
          <SenderPanel clients={clients} onSend={startTransfer} busyClients={busyClients} />
          <TransferQueue clients={clients} transfers={transfers} />
        </div>

        {/* Log */}
        <TransferLog logs={logs} />

        {/* Footer */}
        <p className="text-center text-[10px] font-mono text-muted-foreground/40">
          Computer Networks Lab • Multi-Client TCP/IP File Transfer Protocol Simulation • 2026
        </p>
      </div>
    </div>
  );
}
