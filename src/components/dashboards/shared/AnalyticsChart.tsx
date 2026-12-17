import React from 'react';
import { motion } from 'framer-motion';

interface AnalyticsChartProps {
  data: number[];
  color: string;
  label: string;
  height?: number;
  format?: 'number' | 'currency' | 'percentage';
  showGrid?: boolean;
  animated?: boolean;
}

const AnalyticsChart: React.FC<AnalyticsChartProps> = ({
  data,
  color,
  label,
  height = 200,
  format = 'number',
  showGrid = true,
  animated = true
}) => {
  const maxValue = Math.max(...data);
  const minValue = Math.min(...data);
  const range = maxValue - minValue || 1;

  const formatValue = (value: number) => {
    switch (format) {
      case 'currency':
        return '$' + value.toLocaleString('es-MX');
      case 'percentage':
        return `${value}%`;
      default:
        return value.toLocaleString();
    }
  };

  const generatePath = () => {
    const points = data.map((value, index) => {
      const x = (index / (data.length - 1)) * 100;
      const y = height - ((value - minValue) / range) * (height - 40);
      return `${x},${y}`;
    }).join(' ');
    
    return `M ${points.replace(/,/g, ' L ')}`;
  };

  const generateAreaPath = () => {
    const points = data.map((value, index) => {
      const x = (index / (data.length - 1)) * 100;
      const y = height - ((value - minValue) / range) * (height - 40);
      return `${x},${y}`;
    }).join(' ');
    
    return `M 0,${height} L ${points.replace(/,/g, ' L ')} L 100,${height} Z`;
  };

  return (
    <div className="relative w-full" style={{ height: height + 60 }}>
      <svg 
        width="100%" 
        height={height + 60} 
        className="overflow-visible"
        viewBox={`0 0 100 ${height + 60}`}
        preserveAspectRatio="none"
      >
        {/* Grid Lines */}
        {showGrid && (
          <g className="opacity-20">
            {[0, 0.25, 0.5, 0.75, 1].map((ratio, index) => (
              <motion.line
                key={index}
                initial={{ opacity: 0 }}
                animate={{ opacity: 0.3 }}
                transition={{ delay: index * 0.1 }}
                x1="0"
                y1={height * ratio + 20}
                x2="100"
                y2={height * ratio + 20}
                stroke="#E5E7EB"
                strokeWidth="0.5"
              />
            ))}
            {data.map((_, index) => (
              <motion.line
                key={`vertical-${index}`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 0.2 }}
                transition={{ delay: index * 0.05 + 0.5 }}
                x1={(index / (data.length - 1)) * 100}
                y1="20"
                x2={(index / (data.length - 1)) * 100}
                y2={height + 20}
                stroke="#E5E7EB"
                strokeWidth="0.3"
              />
            ))}
          </g>
        )}

        {/* Area Fill */}
        <motion.path
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.1 }}
          transition={{ delay: 0.8, duration: 1 }}
          d={generateAreaPath()}
          fill={color}
          transform="translate(0, 20)"
        />

        {/* Main Line */}
        <motion.path
          initial={{ pathLength: 0 }}
          animate={{ pathLength: animated ? 1 : 1 }}
          transition={{ 
            delay: 0.5, 
            duration: 2, 
            ease: "easeInOut" 
          }}
          d={generatePath()}
          fill="none"
          stroke={color}
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
          transform="translate(0, 20)"
        />

        {/* Data Points */}
        {data.map((value, index) => {
          const x = (index / (data.length - 1)) * 100;
          const y = height - ((value - minValue) / range) * (height - 40) + 20;
          
          return (
            <g key={index}>
              {/* Point Shadow */}
              <motion.circle
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 0.3 }}
                transition={{ 
                  delay: index * 0.1 + 1,
                  type: "spring",
                  stiffness: 300
                }}
                cx={x}
                cy={y + 2}
                r="6"
                fill="#000000"
              />
              
              {/* Main Point */}
              <motion.circle
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ 
                  delay: index * 0.1 + 1,
                  type: "spring",
                  stiffness: 300
                }}
                whileHover={{ scale: 1.5 }}
                cx={x}
                cy={y}
                r="5"
                fill="white"
                stroke={color}
                strokeWidth="3"
                className="drop-shadow-lg cursor-pointer"
              />
              
              {/* Pulse Effect */}
              <motion.circle
                cx={x}
                cy={y}
                r="5"
                fill={color}
                opacity="0.4"
                animate={{
                  scale: [1, 1.5, 1],
                  opacity: [0.4, 0, 0.4]
                }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  delay: index * 0.2 + 2
                }}
              />
            </g>
          );
        })}

        {/* Value Labels */}
        {data.map((value, index) => {
          const x = (index / (data.length - 1)) * 100;
          const y = height - ((value - minValue) / range) * (height - 40) + 20;
          
          return (
            <motion.g
              key={`label-${index}`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 + 1.5 }}
            >
              <rect
                x={x - 15}
                y={y - 25}
                width="30"
                height="18"
                fill="#1F1F1F"
                rx="4"
                className="drop-shadow-lg"
              />
              <text
                x={x}
                y={y - 12}
                textAnchor="middle"
                className="text-xs font-semibold fill-white"
              >
                {format === 'currency' ? '$' + (value / 1000).toFixed(0) + 'k' : 
                 format === 'percentage' ? `${value}%` : 
                 value > 1000 ? `${(value / 1000).toFixed(1)}k` : value}
              </text>
            </motion.g>
          );
        })}
      </svg>

      {/* Chart Label */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.8 }}
        className="absolute bottom-0 left-0 right-0 text-center"
      >
        <p className="text-sm font-medium text-gray-600">{label}</p>
      </motion.div>

      {/* Hover Tooltip */}
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none">
        {data.map((value, index) => {
          const x = (index / (data.length - 1)) * 100;
          const y = height - ((value - minValue) / range) * (height - 40) + 20;
          
          return (
            <motion.div
              key={`tooltip-${index}`}
              className="absolute transform -translate-x-1/2 -translate-y-full opacity-0 hover:opacity-100 transition-opacity duration-200 pointer-events-auto"
              style={{ left: `${x}%`, top: `${y}px` }}
              whileHover={{ opacity: 1, y: -10 }}
            >
              <div className="bg-[#1F1F1F] text-white px-3 py-2 rounded-lg text-xs font-semibold shadow-xl">
                {formatValue(value)}
                <div className="absolute top-full left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-[#1F1F1F]" />
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};

export default AnalyticsChart;