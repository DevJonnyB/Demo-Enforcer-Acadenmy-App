/**
 * TabsNav.tsx
 * Componente reutilizable para navegación de pestañas
 * Soporta íconos de lucide-react, animaciones, dark mode, scroll horizontal en móviles
 */

import React from 'react';
import { motion } from 'framer-motion';
import { LucideIcon } from 'lucide-react';

export interface TabItem {
  id: string;
  label: string;
  icon: LucideIcon;
  badge?: number;
  disabled?: boolean;
}

interface TabsNavProps {
  tabs: TabItem[];
  activeTab: string;
  onTabChange: (tabId: string) => void;
  variant?: 'default' | 'enforcer' | 'minimal';
  className?: string;
  showBadges?: boolean;
  stickyOffset?: number;
}

/**
 * Paleta de colores Enforcer Academy
 */
const COLORS = {
  enforcer: {
    primary: '#E05A2A',    // Naranja
    gold: '#FFD700',        // Dorado
    dark: '#1F1F1F',        // Gris oscuro
    light: '#F5F5F5',       // Gris claro
  },
  variants: {
    default: 'from-violet-600 to-violet-700',
    enforcer: 'from-orange-600 to-orange-700',
    minimal: 'from-gray-700 to-gray-800',
  },
};

const TabsNav: React.FC<TabsNavProps> = ({
  tabs,
  activeTab,
  onTabChange,
  variant = 'default',
  className = '',
  showBadges = true,
  stickyOffset = 64,
}) => {
  const [isScrolled, setIsScrolled] = React.useState(false);
  const containerRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > stickyOffset);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [stickyOffset]);

  const variantStyles = {
    default: {
      active: 'bg-violet-600 text-white shadow-lg',
      inactive: 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800',
      badge: 'bg-red-500 text-white',
    },
    enforcer: {
      active: `bg-orange-600 text-white shadow-lg`,
      inactive: 'text-gray-600 dark:text-gray-400 hover:bg-orange-50 dark:hover:bg-orange-900/10',
      badge: 'bg-orange-500 text-white',
    },
    minimal: {
      active: 'bg-gray-800 dark:bg-white text-white dark:text-gray-900 shadow-lg',
      inactive: 'text-gray-500 dark:text-gray-500 hover:text-gray-700 dark:hover:text-gray-300',
      badge: 'bg-gray-700 text-white',
    },
  };

  const styles = variantStyles[variant];

  return (
    <div
      className={`
        sticky top-0 z-40 border-b border-gray-200 dark:border-gray-800
        bg-white/95 dark:bg-gray-900/95 backdrop-blur-md
        transition-all duration-300 ${isScrolled ? 'shadow-md' : 'shadow-sm'}
        ${className}
      `}
      style={{ top: 0 }}
    >
      <div className="container mx-auto px-4 py-3">
        {/* Scroll horizontal en móviles, normal en desktop */}
        <div
          ref={containerRef}
          className="overflow-x-auto -mx-4 px-4 pb-2 sm:pb-0 sm:overflow-x-visible"
          style={{ scrollBehavior: 'smooth' }}
        >
          <div className="flex space-x-1 min-w-max sm:min-w-0 sm:flex-wrap gap-2">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              const isDisabled = tab.disabled || false;

              return (
                <motion.button
                  key={tab.id}
                  onClick={() => !isDisabled && onTabChange(tab.id)}
                  disabled={isDisabled}
                  whileHover={!isDisabled && isActive ? { y: -2 } : {}}
                  whileTap={!isDisabled && isActive ? { y: 0 } : {}}
                  className={`
                    relative px-4 py-2.5 rounded-lg font-medium transition-all
                    flex items-center space-x-2 whitespace-nowrap
                    focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500
                    ${isDisabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
                    ${isActive ? styles.active : styles.inactive}
                  `}
                >
                  {/* Ícono */}
                  <Icon
                    className={`w-4 h-4 transition-transform ${
                      isActive ? 'scale-110' : 'scale-100'
                    }`}
                  />

                  {/* Label - oculto en móviles */}
                  <span className="hidden sm:inline">{tab.label}</span>

                  {/* Badge */}
                  {showBadges && tab.badge && tab.badge > 0 && (
                    <motion.span
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className={`
                        absolute -top-2 -right-2 w-5 h-5 rounded-full
                        flex items-center justify-center text-xs font-bold
                        ${styles.badge}
                      `}
                    >
                      {tab.badge > 99 ? '99+' : tab.badge}
                    </motion.span>
                  )}

                  {/* Indicador activo (línea inferior) */}
                  {isActive && (
                    <motion.div
                      layoutId="activeIndicator"
                      className={`
                        absolute -bottom-3 left-0 right-0 h-1
                        bg-gradient-to-r ${COLORS.variants[variant]}
                        rounded-t-full
                      `}
                      transition={{ duration: 0.3, ease: 'easeInOut' }}
                    />
                  )}
                </motion.button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TabsNav;
