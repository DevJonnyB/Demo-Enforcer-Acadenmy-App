import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { guestTheme } from '../theme';

interface HeroAction {
  label: string;
  to?: string;
  onClick?: () => void;
  variant?: 'primary' | 'secondary';
}

interface HeroStat {
  label: string;
  value: string;
  icon?: React.ReactNode;
}

interface GuestPageHeroProps {
  eyebrow?: string;
  title: string;
  highlight?: string;
  description: string;
  backgroundImage?: string;
  alignment?: 'left' | 'center';
  actions?: HeroAction[];
  stats?: HeroStat[];
}

const actionButtonClasses = {
  primary: 'bg-[#E05A2A] text-white shadow-lg shadow-[#E05A2A]/30 hover:bg-[#c94d23]',
  secondary: 'bg-white/10 text-white border border-white/30 hover:bg-white/20'
};

export const GuestPageHero: React.FC<GuestPageHeroProps> = ({
  eyebrow,
  title,
  highlight,
  description,
  backgroundImage = 'https://images.pexels.com/photos/3862132/pexels-photo-3862132.jpeg?auto=compress&cs=tinysrgb&w=1600',
  alignment = 'center',
  actions,
  stats
}) => {
  const isCentered = alignment === 'center';

  return (
    <section className="relative overflow-hidden py-24 md:py-36 text-white">
      <div className="absolute inset-0">
        <img src={backgroundImage} alt="Oil industry background" className="h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-br from-[#05070d]/95 via-[#05070d]/80 to-[#142136]/80" />
      </div>

      <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-col gap-12 px-4 md:px-6">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
          className={`max-w-3xl ${isCentered ? 'mx-auto text-center' : ''}`}
        >
          {eyebrow ? (
            <span className="inline-flex items-center justify-center rounded-full bg-white/10 px-4 py-1 text-sm font-semibold uppercase tracking-[0.2em] text-[#FFD700]">
              {eyebrow}
            </span>
          ) : null}
          <h1 className="mt-6 text-4xl font-extrabold leading-tight md:text-5xl lg:text-6xl">
            <span className="block">{title}</span>
            {highlight ? <span className="block text-[#E05A2A]">{highlight}</span> : null}
          </h1>
          <p className="mt-6 text-lg font-light text-gray-200 md:text-xl">
            {description}
          </p>

          {actions?.length ? (
            <div className={`mt-10 flex flex-col gap-4 sm:flex-row ${isCentered ? 'sm:justify-center' : ''}`}>
              {actions.map((action) => {
                const buttonClass = `${actionButtonClasses[action.variant ?? 'primary']} rounded-xl px-8 py-3 text-sm font-semibold transition-colors duration-200 focus-visible:outline-none ${guestTheme.accentRing}`;

                if (action.to) {
                  return (
                    <Link key={action.label} to={action.to} className={buttonClass}>
                      {action.label}
                    </Link>
                  );
                }

                return (
                  <button key={action.label} onClick={action.onClick} className={buttonClass}>
                    {action.label}
                  </button>
                );
              })}
            </div>
          ) : null}
        </motion.div>

        {stats?.length ? (
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1, ease: 'easeOut' }}
            className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
          >
            {stats.map((stat) => (
              <div
                key={stat.label}
                className="flex flex-col rounded-2xl border border-white/10 bg-white/5 px-6 py-5 shadow-lg backdrop-blur"
              >
                <div className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-gray-200">
                  {stat.icon}
                  <span>{stat.label}</span>
                </div>
                <span className="mt-3 text-3xl font-extrabold text-white md:text-4xl">
                  {stat.value}
                </span>
              </div>
            ))}
          </motion.div>
        ) : null}
      </div>
    </section>
  );
};

export default GuestPageHero;
