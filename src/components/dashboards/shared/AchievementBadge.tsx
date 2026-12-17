// ===============================================
// ENFORCER ACADEMY - AchievementBadge.tsx
// Badge animado con íconos Lucide y efectos de brillo
// ===============================================

import React from "react";
import { motion } from "framer-motion";
import { Zap, Video as LucideIcon } from "lucide-react"; // ✅ se agregó Zap aquí

interface Achievement {
  id: number;
  title: string;
  icon: LucideIcon;
  date: string;
  description: string;
  color: string;
  rarity?: "common" | "rare" | "epic" | "legendary";
  points?: number;
}

interface AchievementBadgeProps {
  achievement: Achievement;
  index: number;
}

const AchievementBadge: React.FC<AchievementBadgeProps> = ({
  achievement,
  index,
}) => {
  const Icon = achievement.icon;

  const getRarityColors = (rarity: string = "common") => {
    switch (rarity) {
      case "legendary":
        return {
          bg: "from-purple-500 to-pink-500",
          border: "border-purple-300",
          glow: "shadow-purple-500/25",
          sparkle: "#FFD700",
        };
      case "epic":
        return {
          bg: "from-indigo-500 to-blue-500",
          border: "border-indigo-300",
          glow: "shadow-indigo-500/25",
          sparkle: "#60A5FA",
        };
      case "rare":
        return {
          bg: "from-green-500 to-emerald-500",
          border: "border-green-300",
          glow: "shadow-green-500/25",
          sparkle: "#34D399",
        };
      default:
        return {
          bg: "from-[#E05A2A] to-orange-500",
          border: "border-orange-300",
          glow: "shadow-orange-500/25",
          sparkle: "#FB923C",
        };
    }
  };

  const rarityColors = getRarityColors(achievement.rarity);

  return (
    <motion.div
      initial={{ scale: 0, rotate: -180, opacity: 0 }}
      animate={{ scale: 1, rotate: 0, opacity: 1 }}
      transition={{
        delay: index * 0.15,
        type: "spring",
        stiffness: 200,
        damping: 15,
      }}
      whileHover={{
        scale: 1.05,
        y: -8,
        transition: { duration: 0.2 },
      }}
      className={`bg-white dark:bg-dark-800 rounded-xl md:rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 p-4 md:p-6 text-center border-2 ${rarityColors.border} relative overflow-hidden group cursor-pointer`}
    >
      {/* Sparkle Background */}
      <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
        {[...Array(8)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-1 h-1 rounded-full"
            style={{
              backgroundColor: rarityColors.sparkle,
              left: `${15 + i * 12}%`,
              top: `${10 + (i % 3) * 25}%`,
            }}
            animate={{
              scale: [0, 1, 0],
              opacity: [0, 1, 0],
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              delay: i * 0.2,
            }}
          />
        ))}
      </div>

      {/* Icono */}
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{
          delay: index * 0.15 + 0.2,
          type: "spring",
          stiffness: 300,
        }}
        className={`w-12 h-12 md:w-16 md:h-16 bg-gradient-to-br ${rarityColors.bg} rounded-xl md:rounded-2xl flex items-center justify-center mx-auto mb-3 md:mb-4 shadow-lg ${rarityColors.glow} relative`}
      >
        <Icon className="w-6 h-6 md:w-8 md:h-8 text-white z-10" />

        {/* Glow pulsante */}
        <motion.div
          className={`absolute inset-0 rounded-xl md:rounded-2xl bg-gradient-to-br ${rarityColors.bg}`}
          animate={{
            scale: [1, 1.1, 1],
            opacity: [0.5, 0.2, 0.5],
          }}
          transition={{
            duration: 3,
            repeat: Infinity,
            delay: index * 0.15 + 1,
          }}
        />
      </motion.div>

      {/* Título */}
      <motion.h4
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: index * 0.15 + 0.3 }}
        className="font-bold text-[#1F1F1F] dark:text-white mb-2 text-sm md:text-lg"
      >
        {achievement.title}
      </motion.h4>

      {/* Puntos / XP */}
      {achievement.points && (
        <motion.div
          initial={{ opacity: 0, scale: 0 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: index * 0.15 + 0.35 }}
          className="flex items-center justify-center space-x-1 mb-2"
        >
          <Zap className="w-3 h-3 md:w-4 md:h-4 text-yellow-400" />
          <span className="text-xs md:text-sm font-bold text-yellow-600">
            +{achievement.points} XP
          </span>
        </motion.div>
      )}

      {/* Fecha */}
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: index * 0.15 + 0.4 }}
        className="text-xs text-gray-500 mb-2 md:mb-3 font-medium"
      >
        {new Date(achievement.date).toLocaleDateString("es-MX", {
          day: "numeric",
          month: "short",
          year: "numeric",
        })}
      </motion.p>

      {/* Descripción */}
      <motion.p
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: index * 0.15 + 0.5 }}
        className="text-xs md:text-sm text-gray-600 dark:text-gray-300 leading-relaxed line-clamp-3"
      >
        {achievement.description}
      </motion.p>

      {/* Indicador de rareza */}
      {achievement.rarity && achievement.rarity !== "common" && (
        <motion.div
          initial={{ opacity: 0, scale: 0 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: index * 0.15 + 0.6 }}
          className="absolute top-2 left-2"
        >
          <div
            className={`w-2 h-2 md:w-3 md:h-3 rounded-full bg-gradient-to-br ${rarityColors.bg} shadow-lg`}
          />
        </motion.div>
      )}

      {/* Efecto Shine */}
      <motion.div
        className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -skew-x-12"
        initial={{ x: "-100%" }}
        animate={{ x: "200%" }}
        transition={{
          duration: 2,
          repeat: Infinity,
          delay: index * 0.15 + 2,
          repeatDelay: 5,
        }}
      />
    </motion.div>
  );
};

export default AchievementBadge;
