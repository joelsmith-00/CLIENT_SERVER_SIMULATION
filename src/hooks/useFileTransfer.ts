import { useState, useCallback, useRef } from 'react';
import { FileTransfer, LogEntry, ClientNode, ActiveRoute } from '@/types/transfer';

const generateId = () => Math.random().toString(36).substring(2, 10);
const PACKET_SIZE = 1024;

const CLIENT_COLORS = [
  'hsl(174, 72%, 50%)', // cyan
  'hsl(142, 70%, 45%)', // green
  'hsl(38, 92%, 50%)',  // amber
  'hsl(280, 70%, 55%)', // purple
  'hsl(350, 70%, 55%)', // rose
  'hsl(210, 100%, 60%)',// blue
];

let ipCounter = 10;

export function createClient(name: string, type: ClientNode['type'] = 'both'): ClientNode {
  const idx = ipCounter++;
  return {
    id: generateId(),
    name,
    ip: `192.168.1.${idx}`,
    port: 8080 + idx,
    type,
    color: CLIENT_COLORS[(idx - 10) % CLIENT_COLORS.length],
  };
}

export function useFileTransfer() {
  const [transfers, setTransfers] = useState<FileTransfer[]>([]);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [activeRoutes, setActiveRoutes] = useState<ActiveRoute[]>([]);
  const intervalsRef = useRef<Map<string, ReturnType<typeof setInterval>>>(new Map());

  const addLog = useCallback((type: LogEntry['type'], source: string, message: string) => {
    setLogs(prev => [{
      id: generateId(),
      timestamp: Date.now(),
      type,
      source,
      message,
    }, ...prev].slice(0, 200));
  }, []);

  const clearInterval_ = (id: string) => {
    const interval = intervalsRef.current.get(id);
    if (interval) {
      clearInterval(interval);
      intervalsRef.current.delete(id);
    }
  };

  const setRoutePhase = (transferId: string, from: string, to: string, phase: ActiveRoute['phase']) => {
    setActiveRoutes(prev => {
      const filtered = prev.filter(r => r.transferId !== transferId);
      return [...filtered, { from, to, phase, transferId }];
    });
  };

  const removeRoute = (transferId: string) => {
    setActiveRoutes(prev => prev.filter(r => r.transferId !== transferId));
  };

  const startTransfer = useCallback((file: File, sender: string, receiver: string) => {
    const totalPackets = Math.max(10, Math.ceil(file.size / PACKET_SIZE));
    const transferId = generateId();

    const transfer: FileTransfer = {
      id: transferId,
      fileName: file.name,
      fileSize: file.size,
      fileType: file.type || 'application/octet-stream',
      sender,
      receiver,
      status: 'queued',
      progress: 0,
      startTime: Date.now(),
      packets: totalPackets,
      packetsTransferred: 0,
    };

    setTransfers(prev => [transfer, ...prev]);
    addLog('info', 'SYSTEM', `New transfer: ${file.name} (${formatFileSize(file.size)}) [${sender} → ${receiver}]`);
    addLog('info', sender, `TCP SYN → SERVER [Port 8080]`);
    addLog('info', 'SERVER', `TCP SYN-ACK → ${sender}`);
    addLog('success', sender, `TCP ACK — Connection established`);

    setTimeout(() => {
      setRoutePhase(transferId, sender, receiver, 'upload');
      addLog('info', sender, `Beginning upload: ${file.name}`);
      
      setTransfers(prev => prev.map(t => 
        t.id === transferId ? { ...t, status: 'uploading' } : t
      ));

      let progress = 0;
      const uploadSpeed = Math.max(2, Math.min(5, 50 / totalPackets * 100));
      
      const uploadInterval = setInterval(() => {
        progress += uploadSpeed;
        
        if (progress >= 100) {
          clearInterval_(transferId + '_upload');
          
          setTransfers(prev => prev.map(t => 
            t.id === transferId ? { ...t, status: 'uploading', progress: 33 } : t
          ));
          addLog('success', 'SERVER', `Upload from ${sender} complete. File buffered.`);
          addLog('packet', sender, `${totalPackets} packets transmitted, 0 lost`);

          setTimeout(() => {
            setRoutePhase(transferId, sender, receiver, 'process');
            addLog('info', 'SERVER', `Processing: CRC32 checksum for ${file.name}...`);
            setTransfers(prev => prev.map(t => 
              t.id === transferId ? { ...t, status: 'processing', progress: 50 } : t
            ));
            
            setTimeout(() => {
              addLog('success', 'SERVER', `CRC32 checksum verified ✓`);
              addLog('info', 'SERVER', `Routing to ${receiver}...`);
              
              setTimeout(() => {
                setRoutePhase(transferId, sender, receiver, 'download');
                addLog('info', 'SERVER', `TCP SYN → ${receiver}`);
                addLog('success', 'SERVER', `Connection established with ${receiver}`);

                setTransfers(prev => prev.map(t => 
                  t.id === transferId ? { ...t, status: 'downloading', progress: 66 } : t
                ));

                let dlProgress = 0;
                const dlInterval = setInterval(() => {
                  dlProgress += uploadSpeed;
                  
                  if (dlProgress >= 100) {
                    clearInterval_(transferId + '_download');
                    removeRoute(transferId);
                    
                    setTransfers(prev => prev.map(t => 
                      t.id === transferId ? { 
                        ...t, status: 'completed', progress: 100,
                        endTime: Date.now(), packetsTransferred: totalPackets 
                      } : t
                    ));
                    addLog('success', receiver, `File received: ${file.name}`);
                    addLog('success', 'SYSTEM', `Transfer ${sender}→${receiver} complete in ${((Date.now() - transfer.startTime) / 1000).toFixed(1)}s`);
                    addLog('info', 'SERVER', `TCP FIN → connections closed`);
                  } else {
                    const packetsNow = Math.floor((dlProgress / 100) * totalPackets);
                    setTransfers(prev => prev.map(t => 
                      t.id === transferId ? { 
                        ...t, progress: 66 + (dlProgress / 100) * 34,
                        packetsTransferred: Math.floor(totalPackets * 0.5) + packetsNow 
                      } : t
                    ));
                    if (Math.random() > 0.7) {
                      addLog('packet', 'SERVER', `PKT #${packetsNow} → ${receiver} [ACK]`);
                    }
                  }
                }, 120);
                intervalsRef.current.set(transferId + '_download', dlInterval);
              }, 800);
            }, 600);
          }, 1200);
        } else {
          const packetsNow = Math.floor((progress / 100) * totalPackets);
          setTransfers(prev => prev.map(t => 
            t.id === transferId ? { 
              ...t, progress: (progress / 100) * 33, packetsTransferred: packetsNow 
            } : t
          ));
          if (Math.random() > 0.7) {
            addLog('packet', sender, `PKT #${packetsNow} → SERVER [SEQ ${packetsNow * PACKET_SIZE}]`);
          }
        }
      }, 120);
      intervalsRef.current.set(transferId + '_upload', uploadInterval);
    }, 500);

    return transferId;
  }, [addLog]);

  return { transfers, logs, activeRoutes, startTransfer, addLog };
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1048576) return (bytes / 1024).toFixed(1) + ' KB';
  return (bytes / 1048576).toFixed(1) + ' MB';
}
