import { LogEntry } from '@/types/transfer';
import { motion, AnimatePresence } from 'framer-motion';
import { Terminal } from 'lucide-react';
import { useRef, useEffect } from 'react';

interface Props {
  logs: LogEntry[];
}

const typeColors: Record<LogEntry['type'], string> = {
  info: 'text-info',
  success: 'text-accent',
  warning: 'text-warning',
  error: 'text-destructive',
  packet: 'text-primary',
};

const typeIcons: Record<LogEntry['type'], string> = {
  info: 'ℹ',
  success: '✓',
  warning: '⚠',
  error: '✗',
  packet: '→',
};

export default function TransferLog({ logs }: Props) {
  const scrollRef = useRef<HTMLDivElement>(null);

  return (
    <div className="bg-card border border-border rounded-lg overflow-hidden">
      <div className="flex items-center gap-2 px-4 py-2 border-b border-border bg-secondary/50">
        <Terminal className="w-4 h-4 text-primary" />
        <span className="text-xs font-mono font-semibold text-foreground">Network Activity Log</span>
        <span className="text-[10px] font-mono text-muted-foreground ml-auto">{logs.length} entries</span>
      </div>
      <div ref={scrollRef} className="h-52 overflow-y-auto p-2 space-y-0.5 font-mono text-[11px] scanline">
        {logs.length === 0 ? (
          <div className="flex items-center justify-center h-full text-muted-foreground/40">
            <span>Waiting for network activity...</span>
          </div>
        ) : (
          <AnimatePresence initial={false}>
            {logs.map(log => (
              <motion.div
                key={log.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                className="flex gap-2 py-0.5 hover:bg-secondary/30 px-1 rounded"
              >
                <span className="text-muted-foreground/50 flex-shrink-0">
                  {new Date(log.timestamp).toLocaleTimeString('en-US', { hour12: false })}
                </span>
                <span className={`flex-shrink-0 ${typeColors[log.type]}`}>
                  {typeIcons[log.type]}
                </span>
                <span className="text-muted-foreground flex-shrink-0">[{log.source}]</span>
                <span className="text-foreground/80">{log.message}</span>
              </motion.div>
            ))}
          </AnimatePresence>
        )}
      </div>
    </div>
  );
}
