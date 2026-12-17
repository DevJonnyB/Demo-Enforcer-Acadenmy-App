import React from 'react';
import { motion } from 'framer-motion';
import { guestTheme } from '../theme';

interface GuestSectionProps {
  title?: string;
  highlight?: string;
  description?: string;
  alignment?: 'left' | 'center';
  subdued?: boolean;
  children: React.ReactNode;
}

export const GuestSection: React.FC<GuestSectionProps> = ({
  title,
  highlight,
  description,
  alignment = 'left',
  subdued = false,
  children
}) => {
  const textAlign = alignment === 'center' ? 'text-center' : 'text-left';

  return (
    <section className={`${subdued ? guestTheme.mutedSurface : guestTheme.pageBackground} py-16 md:py-20`}> 
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-12 px-4 md:px-6">
        {(title || description) ? (
          <div className={`${guestTheme.surface} ${guestTheme.border} border rounded-3xl px-6 py-8 shadow-xl`}> 
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.5 }}
              className={`mx-auto flex max-w-3xl flex-col gap-4 ${textAlign}`}
            >
              {title ? (
                <h2 className={`text-3xl font-extrabold leading-tight sm:text-4xl ${guestTheme.primaryText}`}>
                  {title}
                  {highlight ? <span className={`block text-3xl text-[#E05A2A] sm:text-4xl`}>{highlight}</span> : null}
                </h2>
              ) : null}
              {description ? (
                <p className={`text-base sm:text-lg ${guestTheme.secondaryText}`}>
                  {description}
                </p>
              ) : null}
            </motion.div>
          </div>
        ) : null}

        <div>{children}</div>
      </div>
    </section>
  );
};

export default GuestSection;
