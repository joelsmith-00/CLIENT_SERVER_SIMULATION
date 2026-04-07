import { useState, useCallback } from 'react';
import { Upload, File, Send, ChevronDown } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { formatFileSize } from '@/hooks/useFileTransfer';
import { ClientNode } from '@/types/transfer';

interface Props {
  clients: ClientNode[];
  onSend: (file: File, sender: string, receiver: string) => void;
  busyClients: Set<string>;
}

export default function SenderPanel({ clients, onSend, busyClients }: Props) {
  const [dragOver, setDragOver] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [senderId, setSenderId] = useState(clients[0]?.id || '');
  const [receiverId, setReceiverId] = useState(clients[1]?.id || '');

  const sender = clients.find(c => c.id === senderId);
  const receiver = clients.find(c => c.id === receiverId);
  const otherClients = clients.filter(c => c.id !== senderId);
  const isBusy = sender ? busyClients.has(sender.name) : false;

  // Update defaults when clients change
  if (!sender && clients.length > 0) setSenderId(clients[0].id);
  if (!receiver && clients.length > 1) setReceiverId(clients[1].id);
  if (senderId === receiverId && otherClients.length > 0) setReceiverId(otherClients[0].id);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) setSelectedFile(file);
  }, []);

  const handleSend = () => {
    if (selectedFile && sender && receiver && !isBusy) {
      onSend(selectedFile, sender.name, receiver.name);
      setSelectedFile(null);
    }
  };

  const fileIcon = (type: string) => {
    if (type.startsWith('image/')) return '🖼️';
    if (type.includes('pdf')) return '📄';
    if (type.includes('zip') || type.includes('rar')) return '📦';
    if (type.includes('video')) return '🎬';
    if (type.includes('audio')) return '🎵';
    if (type.includes('word') || type.includes('doc')) return '📝';
    if (type.includes('sheet') || type.includes('excel')) return '📊';
    return '📁';
  };

  return (
    <div className="bg-card border border-border rounded-lg p-4 space-y-4">
      <div className="flex items-center gap-2">
        <div className="w-2 h-2 rounded-full bg-primary animate-pulse-glow" />
        <h3 className="font-mono text-sm font-semibold text-foreground">Send File</h3>
      </div>

      {/* Sender / Receiver selectors */}
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1">
          <label className="text-[10px] font-mono text-muted-foreground uppercase">From (Sender)</label>
          <div className="relative">
            <select
              value={senderId}
              onChange={e => {
                setSenderId(e.target.value);
                if (e.target.value === receiverId) {
                  const other = clients.find(c => c.id !== e.target.value);
                  if (other) setReceiverId(other.id);
                }
              }}
              className="w-full bg-secondary border border-border rounded-md px-3 py-2 text-sm font-mono text-foreground appearance-none cursor-pointer pr-8 focus:outline-none focus:ring-1 focus:ring-primary"
            >
              {clients.map(c => (
                <option key={c.id} value={c.id}>{c.name} ({c.ip})</option>
              ))}
            </select>
            <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
          </div>
        </div>
        <div className="space-y-1">
          <label className="text-[10px] font-mono text-muted-foreground uppercase">To (Receiver)</label>
          <div className="relative">
            <select
              value={receiverId}
              onChange={e => setReceiverId(e.target.value)}
              className="w-full bg-secondary border border-border rounded-md px-3 py-2 text-sm font-mono text-foreground appearance-none cursor-pointer pr-8 focus:outline-none focus:ring-1 focus:ring-primary"
            >
              {otherClients.map(c => (
                <option key={c.id} value={c.id}>{c.name} ({c.ip})</option>
              ))}
            </select>
            <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
          </div>
        </div>
      </div>

      {/* Route preview */}
      {sender && receiver && (
        <div className="flex items-center justify-center gap-2 text-xs font-mono py-1">
          <span style={{ color: sender.color }}>{sender.name}</span>
          <span className="text-muted-foreground">→</span>
          <span className="text-primary">SERVER</span>
          <span className="text-muted-foreground">→</span>
          <span style={{ color: receiver.color }}>{receiver.name}</span>
        </div>
      )}

      {/* Drop zone */}
      <div
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
        className={`relative border-2 border-dashed rounded-lg p-5 text-center transition-all cursor-pointer ${
          dragOver ? 'border-primary bg-primary/5' : 'border-border hover:border-muted-foreground/50'
        }`}
        onClick={() => document.getElementById('file-input')?.click()}
      >
        <input id="file-input" type="file" className="hidden" onChange={e => {
          const file = e.target.files?.[0];
          if (file) setSelectedFile(file);
        }} />
        <Upload className={`w-7 h-7 mx-auto mb-1.5 ${dragOver ? 'text-primary' : 'text-muted-foreground'}`} />
        <p className="text-xs text-muted-foreground">
          {dragOver ? 'Drop file here' : 'Drag & drop or click to select file'}
        </p>
      </div>

      {/* Selected file */}
      <AnimatePresence>
        {selectedFile && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="bg-secondary rounded-lg p-3 flex items-center gap-3"
          >
            <span className="text-2xl">{fileIcon(selectedFile.type)}</span>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate text-foreground">{selectedFile.name}</p>
              <p className="text-xs text-muted-foreground">{formatFileSize(selectedFile.size)}</p>
            </div>
            <File className="w-4 h-4 text-muted-foreground flex-shrink-0" />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Send button */}
      <button
        onClick={handleSend}
        disabled={!selectedFile || isBusy || !receiver || senderId === receiverId}
        className={`w-full flex items-center justify-center gap-2 py-2.5 rounded-lg font-mono text-sm font-medium transition-all ${
          selectedFile && !isBusy && receiver
            ? 'bg-primary text-primary-foreground hover:opacity-90 glow-primary'
            : 'bg-secondary text-muted-foreground cursor-not-allowed'
        }`}
      >
        <Send className="w-4 h-4" />
        {isBusy ? 'Transfer in progress...' : `Send File`}
      </button>
    </div>
  );
}
