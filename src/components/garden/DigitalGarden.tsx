import React from 'react';
import { motion } from 'framer-motion';
import { useApp } from '@/contexts/AppContext';

export const DigitalGarden: React.FC = () => {
  const { covenants, penalties } = useApp();

  const activeCovenants = covenants.filter(c => c.status === 'active');
  const completedCovenants = covenants.filter(c => c.status === 'completed');
  
  // Check if covenant has unpaid penalties
  const hasUnpaidPenalty = (covenantId: string) => 
    penalties.some(p => p.covenantId === covenantId && !p.isPaid);

  // Tree SVG component
  const Tree = ({ 
    covenant, 
    index, 
    isDormant = false 
  }: { 
    covenant: typeof covenants[0]; 
    index: number; 
    isDormant?: boolean;
  }) => {
    const colors = isDormant 
      ? { trunk: '#78716c', leaves: '#a8a29e' }
      : { trunk: '#92400e', leaves: '#10b981' };
    
    const size = Math.min(1.2, 0.6 + (covenant.streakCount / 30) * 0.6);

    return (
      <motion.g
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: size, opacity: 1 }}
        transition={{ delay: index * 0.1, type: 'spring', stiffness: 200 }}
      >
        {/* Trunk */}
        <rect
          x="45"
          y="60"
          width="10"
          height="35"
          fill={colors.trunk}
          rx="2"
        />
        {/* Leaves - layered circles */}
        <circle cx="50" cy="45" r="25" fill={colors.leaves} opacity="0.9" />
        <circle cx="35" cy="55" r="18" fill={colors.leaves} opacity="0.8" />
        <circle cx="65" cy="55" r="18" fill={colors.leaves} opacity="0.8" />
        <circle cx="50" cy="30" r="15" fill={colors.leaves} opacity="0.7" />
        
        {/* Fruits (for streaks > 10) */}
        {covenant.streakCount > 10 && !isDormant && (
          <>
            <circle cx="40" cy="40" r="4" fill="#f59e0b" />
            <circle cx="60" cy="45" r="4" fill="#f59e0b" />
          </>
        )}
        
        {/* Streak count label */}
        <text
          x="50"
          y="105"
          textAnchor="middle"
          fontSize="10"
          fill="hsl(var(--muted-foreground))"
          fontFamily="Inter, sans-serif"
        >
          {covenant.streakCount}d
        </text>
      </motion.g>
    );
  };

  return (
    <div className="bg-card rounded-arch p-4 shadow-md border border-border/50">
      <h3 className="text-lg font-serif font-semibold text-foreground mb-4">Your Garden</h3>
      
      <div className="relative aspect-[2/1] bg-gradient-to-b from-muted/30 to-muted/60 rounded-lg overflow-hidden">
        {/* Ground */}
        <div className="absolute bottom-0 left-0 right-0 h-1/4 bg-emerald-900/20" />
        
        {/* Sun */}
        <motion.div
          className="absolute top-4 right-4 w-12 h-12 rounded-full bg-gradient-to-br from-secondary to-gold-400"
          animate={{ 
            boxShadow: [
              '0 0 20px hsl(38 92% 44% / 0.3)',
              '0 0 40px hsl(38 92% 44% / 0.5)',
              '0 0 20px hsl(38 92% 44% / 0.3)',
            ]
          }}
          transition={{ duration: 3, repeat: Infinity }}
        />

        {/* Trees */}
        <svg 
          className="w-full h-full" 
          viewBox="0 0 400 200" 
          preserveAspectRatio="xMidYMax meet"
        >
          {activeCovenants.map((covenant, index) => {
            const isDormant = hasUnpaidPenalty(covenant.id);
            const xOffset = 50 + (index % 4) * 90;
            const yOffset = index >= 4 ? 20 : 0;
            
            return (
              <g key={covenant.id} transform={`translate(${xOffset}, ${yOffset})`}>
                <Tree covenant={covenant} index={index} isDormant={isDormant} />
              </g>
            );
          })}
        </svg>

        {/* Empty state */}
        {activeCovenants.length === 0 && (
          <div className="absolute inset-0 flex items-center justify-center">
            <p className="text-muted-foreground text-sm">Plant your first tree by creating a covenant</p>
          </div>
        )}
      </div>

      <p className="text-sm text-muted-foreground mt-3 text-center">
        {activeCovenants.length} active • {completedCovenants.length} completed
      </p>
    </div>
  );
};
