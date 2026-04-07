import { motion, AnimatePresence } from 'framer-motion';
import { Server, Monitor } from 'lucide-react';
import { ClientNode, ActiveRoute } from '@/types/transfer';

interface Props {
  clients: ClientNode[];
  activeRoutes: ActiveRoute[];
}

const Packet = ({ delay, color }: { delay: number; color: string }) => (
  <motion.circle
    r="4"
    fill={color}
    initial={{ opacity: 0 }}
    animate={{ opacity: [0, 1, 1, 0] }}
    transition={{ duration: 1.2, delay, repeat: Infinity, repeatDelay: 0.3 }}
    style={{ filter: `drop-shadow(0 0 6px ${color})` }}
  />
);

export default function NetworkTopology({ clients, activeRoutes }: Props) {
  const cx = 400; // center x (server)
  const cy = 120; // center y
  const radius = 100;

  // Position clients in a circle around server
  const getClientPos = (index: number, total: number) => {
    const angle = (index / total) * Math.PI * 2 - Math.PI / 2;
    return {
      x: cx + Math.cos(angle) * (total <= 3 ? 160 : 140 + total * 8),
      y: cy + Math.sin(angle) * (total <= 3 ? 80 : 70 + total * 4),
    };
  };

  const clientPositions = clients.map((c, i) => ({
    ...c,
    pos: getClientPos(i, clients.length),
  }));

  const svgHeight = Math.max(240, 120 + clients.length * 15);

  const findRouteForClient = (clientName: string) => {
    return activeRoutes.find(r => r.from === clientName || r.to === clientName);
  };

  return (
    <div className="bg-card border border-border rounded-lg overflow-hidden grid-bg scanline">
      <svg
        viewBox={`0 0 800 ${svgHeight}`}
        className="w-full"
        style={{ minHeight: 200, maxHeight: 300 }}
      >
        {/* Connection lines */}
        {clientPositions.map(client => {
          const route = findRouteForClient(client.name);
          const isActive = !!route;
          const isUpload = route?.phase === 'upload' && route.from === client.name;
          const isDownload = route?.phase === 'download' && route.to === client.name;

          return (
            <g key={client.id}>
              <line
                x1={client.pos.x}
                y1={client.pos.y}
                x2={cx}
                y2={cy}
                stroke={isActive ? client.color : 'hsl(220, 15%, 20%)'}
                strokeWidth={isActive ? 2 : 1}
                strokeDasharray={isActive ? '6 4' : 'none'}
                opacity={isActive ? 0.8 : 0.4}
              />

              {/* Animated packets along the line */}
              {isUpload && [0, 0.3, 0.6].map((d, i) => (
                <motion.circle
                  key={`up-${i}`}
                  r="4"
                  fill={client.color}
                  style={{ filter: `drop-shadow(0 0 6px ${client.color})` }}
                  initial={{ cx: client.pos.x, cy: client.pos.y, opacity: 0 }}
                  animate={{
                    cx: [client.pos.x, cx],
                    cy: [client.pos.y, cy],
                    opacity: [0, 1, 1, 0],
                  }}
                  transition={{ duration: 1.2, delay: d, repeat: Infinity, repeatDelay: 0.5, ease: 'easeInOut' }}
                />
              ))}
              {isDownload && [0, 0.3, 0.6].map((d, i) => (
                <motion.circle
                  key={`dl-${i}`}
                  r="4"
                  fill={client.color}
                  style={{ filter: `drop-shadow(0 0 6px ${client.color})` }}
                  initial={{ cx: cx, cy: cy, opacity: 0 }}
                  animate={{
                    cx: [cx, client.pos.x],
                    cy: [cy, client.pos.y],
                    opacity: [0, 1, 1, 0],
                  }}
                  transition={{ duration: 1.2, delay: d, repeat: Infinity, repeatDelay: 0.5, ease: 'easeInOut' }}
                />
              ))}
            </g>
          );
        })}

        {/* Server node */}
        <g>
          <motion.rect
            x={cx - 28}
            y={cy - 28}
            width={56}
            height={56}
            rx={10}
            fill="hsl(220, 18%, 10%)"
            stroke={activeRoutes.length > 0 ? 'hsl(174, 72%, 50%)' : 'hsl(220, 15%, 25%)'}
            strokeWidth={2}
            animate={activeRoutes.some(r => r.phase === 'process') ? { scale: [1, 1.05, 1] } : {}}
            transition={{ duration: 1, repeat: Infinity }}
            style={{ transformOrigin: `${cx}px ${cy}px`, filter: activeRoutes.length > 0 ? 'drop-shadow(0 0 12px hsl(174, 72%, 50%))' : 'none' }}
          />
          <foreignObject x={cx - 14} y={cy - 14} width={28} height={28}>
            <Server className={`w-7 h-7 ${activeRoutes.length > 0 ? 'text-primary' : 'text-muted-foreground'}`} />
          </foreignObject>
          <text x={cx} y={cy + 42} textAnchor="middle" fill="hsl(180, 10%, 70%)" fontSize="11" fontFamily="JetBrains Mono">SERVER</text>
          <text x={cx} y={cy + 54} textAnchor="middle" fill="hsl(220, 10%, 45%)" fontSize="9" fontFamily="JetBrains Mono">
            {activeRoutes.length > 0 ? `${activeRoutes.length} active route${activeRoutes.length > 1 ? 's' : ''}` : 'standby'}
          </text>
        </g>

        {/* Client nodes */}
        {clientPositions.map(client => {
          const route = findRouteForClient(client.name);
          const isActive = !!route;

          return (
            <g key={client.id}>
              <motion.rect
                x={client.pos.x - 22}
                y={client.pos.y - 22}
                width={44}
                height={44}
                rx={8}
                fill="hsl(220, 18%, 10%)"
                stroke={isActive ? client.color : 'hsl(220, 15%, 25%)'}
                strokeWidth={isActive ? 2 : 1}
                animate={isActive ? { scale: [1, 1.04, 1] } : {}}
                transition={{ duration: 1.5, repeat: Infinity }}
                style={{
                  transformOrigin: `${client.pos.x}px ${client.pos.y}px`,
                  filter: isActive ? `drop-shadow(0 0 10px ${client.color})` : 'none',
                }}
              />
              <foreignObject x={client.pos.x - 10} y={client.pos.y - 10} width={20} height={20}>
                <Monitor className="w-5 h-5" style={{ color: isActive ? client.color : 'hsl(220, 10%, 50%)' }} />
              </foreignObject>
              <text x={client.pos.x} y={client.pos.y + 34} textAnchor="middle" fill={client.color} fontSize="10" fontFamily="JetBrains Mono" fontWeight="500">
                {client.name}
              </text>
              <text x={client.pos.x} y={client.pos.y + 46} textAnchor="middle" fill="hsl(220, 10%, 45%)" fontSize="8" fontFamily="JetBrains Mono">
                {client.ip}
              </text>
            </g>
          );
        })}

        {/* Protocol label */}
        <text x={cx} y={svgHeight - 8} textAnchor="middle" fill="hsl(220, 10%, 30%)" fontSize="9" fontFamily="JetBrains Mono">
          TCP/IP • Star Topology • Port 8080 • AES-256 Encrypted
        </text>
      </svg>
    </div>
  );
}
