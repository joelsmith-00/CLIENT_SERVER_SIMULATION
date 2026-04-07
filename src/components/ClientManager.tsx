import { ClientNode } from '@/types/transfer';
import { UserPlus, Trash2, Monitor, Wifi } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface Props {
  clients: ClientNode[];
  onAdd: () => void;
  onRemove: (id: string) => void;
}

export default function ClientManager({ clients, onAdd, onRemove }: Props) {
  return (
    <div className="bg-card border border-border rounded-lg p-4 space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Wifi className="w-4 h-4 text-primary" />
          <h3 className="font-mono text-sm font-semibold text-foreground">Connected Clients</h3>
          <span className="text-[10px] font-mono bg-primary/10 text-primary px-1.5 py-0.5 rounded">
            {clients.length}
          </span>
        </div>
        <button
          onClick={onAdd}
          className="flex items-center gap-1.5 text-xs font-mono bg-primary/10 text-primary hover:bg-primary/20 px-3 py-1.5 rounded-md transition-colors"
        >
          <UserPlus className="w-3.5 h-3.5" />
          Add Client
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2">
        {/* Server node (fixed) */}
        <div className="bg-secondary/60 border border-border rounded-lg p-2.5 text-center">
          <div className="w-8 h-8 mx-auto rounded-md bg-primary/10 border border-primary/30 flex items-center justify-center mb-1.5">
            <Monitor className="w-4 h-4 text-primary" />
          </div>
          <p className="text-xs font-mono font-medium text-foreground">SERVER</p>
          <p className="text-[9px] font-mono text-muted-foreground">192.168.1.1</p>
          <span className="text-[9px] font-mono text-primary">● ONLINE</span>
        </div>

        {/* Client nodes */}
        <AnimatePresence>
          {clients.map(client => (
            <motion.div
              key={client.id}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              className="bg-secondary/40 border border-border rounded-lg p-2.5 text-center relative group"
            >
              {clients.length > 2 && (
                <button
                  onClick={() => onRemove(client.id)}
                  className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity p-0.5 rounded hover:bg-destructive/20"
                >
                  <Trash2 className="w-3 h-3 text-destructive" />
                </button>
              )}
              <div
                className="w-8 h-8 mx-auto rounded-md border flex items-center justify-center mb-1.5"
                style={{ borderColor: client.color, backgroundColor: client.color + '15' }}
              >
                <Monitor className="w-4 h-4" style={{ color: client.color }} />
              </div>
              <p className="text-xs font-mono font-medium text-foreground">{client.name}</p>
              <p className="text-[9px] font-mono text-muted-foreground">{client.ip}</p>
              <span className="text-[9px] font-mono" style={{ color: client.color }}>● ONLINE</span>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
