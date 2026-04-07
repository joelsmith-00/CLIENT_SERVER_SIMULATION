import { FileTransfer, ClientNode } from '@/types/transfer';
import { formatFileSize } from '@/hooks/useFileTransfer';
import { CheckCircle2, Download, ArrowRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface Props {
  clients: ClientNode[];
  transfers: FileTransfer[];
}

export default function TransferQueue({ clients, transfers }: Props) {
  const activeTransfers = transfers.filter(t => t.status !== 'completed' && t.status !== 'failed');
  const completedTransfers = transfers.filter(t => t.status === 'completed');

  const statusLabel = (status: FileTransfer['status']) => {
    switch (status) {
      case 'queued': return { text: 'QUEUED', cls: 'text-muted-foreground' };
      case 'uploading': return { text: 'UPLOADING', cls: 'text-primary' };
      case 'processing': return { text: 'PROCESSING', cls: 'text-warning' };
      case 'downloading': return { text: 'DELIVERING', cls: 'text-accent' };
      case 'completed': return { text: 'COMPLETE', cls: 'text-accent' };
      case 'failed': return { text: 'FAILED', cls: 'text-destructive' };
    }
  };

  const getClientColor = (name: string) => {
    return clients.find(c => c.name === name)?.color || 'hsl(174, 72%, 50%)';
  };

  return (
    <div className="bg-card border border-border rounded-lg p-4 space-y-4">
      <div className="flex items-center gap-2">
        <Download className="w-4 h-4 text-primary" />
        <h3 className="font-mono text-sm font-semibold text-foreground">Transfer Queue</h3>
        <span className="text-[10px] font-mono text-muted-foreground ml-auto">
          {activeTransfers.length} active • {completedTransfers.length} completed
        </span>
      </div>

      <div className="max-h-64 overflow-y-auto space-y-2">
        {transfers.length === 0 ? (
          <p className="text-xs text-muted-foreground/50 text-center py-6 font-mono">
            No transfers yet — select a file to send
          </p>
        ) : (
          <AnimatePresence initial={false}>
            {transfers.map(t => {
              const status = statusLabel(t.status);
              return (
                <motion.div
                  key={t.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-secondary/50 rounded-lg p-3 space-y-2"
                >
                  <div className="flex items-center gap-2 text-xs font-mono">
                    <span style={{ color: getClientColor(t.sender) }}>{t.sender}</span>
                    <ArrowRight className="w-3 h-3 text-muted-foreground" />
                    <span className="text-muted-foreground">SERVER</span>
                    <ArrowRight className="w-3 h-3 text-muted-foreground" />
                    <span style={{ color: getClientColor(t.receiver) }}>{t.receiver}</span>
                    <span className={`ml-auto text-[10px] font-semibold ${status.cls}`}>
                      {status.text}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    {t.status === 'completed' ? (
                      <CheckCircle2 className="w-4 h-4 text-accent flex-shrink-0" />
                    ) : (
                      <Download className="w-4 h-4 text-primary flex-shrink-0 animate-pulse" />
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium truncate text-foreground">{t.fileName}</p>
                      <p className="text-[10px] text-muted-foreground">
                        {formatFileSize(t.fileSize)} • {t.packetsTransferred}/{t.packets} packets
                        {t.endTime && ` • ${((t.endTime - t.startTime) / 1000).toFixed(1)}s`}
                      </p>
                    </div>
                  </div>
                  {t.status !== 'completed' && t.status !== 'failed' && (
                    <div className="w-full bg-background rounded-full h-1.5 overflow-hidden">
                      <motion.div
                        className={`h-full rounded-full ${
                          t.status === 'processing' ? 'bg-warning' : 
                          t.status === 'downloading' ? 'bg-accent' : 'bg-primary'
                        }`}
                        initial={{ width: 0 }}
                        animate={{ width: `${t.progress}%` }}
                        transition={{ duration: 0.3 }}
                      />
                    </div>
                  )}
                </motion.div>
              );
            })}
          </AnimatePresence>
        )}
      </div>
    </div>
  );
}
