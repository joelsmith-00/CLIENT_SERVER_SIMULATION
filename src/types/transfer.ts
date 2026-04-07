export interface FileTransfer {
  id: string;
  fileName: string;
  fileSize: number;
  fileType: string;
  sender: string;
  receiver: string;
  status: 'queued' | 'uploading' | 'processing' | 'downloading' | 'completed' | 'failed';
  progress: number;
  startTime: number;
  endTime?: number;
  packets: number;
  packetsTransferred: number;
}

export interface LogEntry {
  id: string;
  timestamp: number;
  type: 'info' | 'success' | 'warning' | 'error' | 'packet';
  source: string;
  message: string;
}

export interface ClientNode {
  id: string;
  name: string;
  ip: string;
  port: number;
  type: 'sender' | 'receiver' | 'both';
  color: string;
}

export interface ActiveRoute {
  from: string;
  to: string;
  phase: 'upload' | 'process' | 'download';
  transferId: string;
}
