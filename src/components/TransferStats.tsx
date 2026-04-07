import { FileTransfer } from '@/types/transfer';
import { formatFileSize } from '@/hooks/useFileTransfer';
import { Activity, Wifi, HardDrive, Zap, Users } from 'lucide-react';
import { ClientNode } from '@/types/transfer';

interface Props {
  transfers: FileTransfer[];
  clientCount: number;
}

export default function TransferStats({ transfers, clientCount }: Props) {
  const completed = transfers.filter(t => t.status === 'completed');
  const totalBytes = completed.reduce((sum, t) => sum + t.fileSize, 0);
  const totalPackets = completed.reduce((sum, t) => sum + t.packets, 0);
  const avgTime = completed.length > 0
    ? completed.reduce((sum, t) => sum + ((t.endTime || 0) - t.startTime), 0) / completed.length / 1000
    : 0;

  const stats = [
    { icon: Users, label: 'Clients', value: clientCount.toString(), color: 'text-primary' },
    { icon: Activity, label: 'Transfers', value: `${completed.length}/${transfers.length}`, color: 'text-accent' },
    { icon: HardDrive, label: 'Data Sent', value: formatFileSize(totalBytes), color: 'text-info' },
    { icon: Wifi, label: 'Packets', value: totalPackets.toString(), color: 'text-warning' },
    { icon: Zap, label: 'Avg Time', value: avgTime > 0 ? `${avgTime.toFixed(1)}s` : '—', color: 'text-primary' },
  ];

  return (
    <div className="grid grid-cols-5 gap-2">
      {stats.map(({ icon: Icon, label, value, color }) => (
        <div key={label} className="bg-card border border-border rounded-lg p-2.5 text-center">
          <Icon className={`w-4 h-4 mx-auto mb-1 ${color}`} />
          <p className="text-base font-mono font-bold text-foreground">{value}</p>
          <p className="text-[9px] font-mono text-muted-foreground">{label}</p>
        </div>
      ))}
    </div>
  );
}
