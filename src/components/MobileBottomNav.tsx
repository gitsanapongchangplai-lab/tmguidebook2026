import React from 'react';
import {
  Briefcase,
  FileX2,
  Home,
  Scale,
  ShieldAlert,
} from 'lucide-react';
import type { ActiveRoute, PetitionType } from '../types/precedent';

interface MobileBottomNavProps {
  route: ActiveRoute;
  activePetition: PetitionType;
  basketCount: number;
  basketOpen: boolean;
  onNavigateHome: () => void;
  onSelectPetition: (type: PetitionType) => void;
  onOpenBasket: () => void;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  route,
  activePetition,
  basketCount,
  basketOpen,
  onNavigateHome,
  onSelectPetition,
  onOpenBasket,
}) => {
  const tabs = [
    {
      id: 'home',
      label: 'หน้าแรก',
      icon: Home,
      active: !basketOpen && route === 'home',
      onClick: onNavigateHome,
    },
    {
      id: 'appeal',
      label: 'อุทธรณ์',
      icon: Scale,
      active: !basketOpen && route === 'petition' && activePetition === 'appeal',
      onClick: () => onSelectPetition('appeal'),
    },
    {
      id: 'cancellation',
      label: 'เพิกถอน',
      icon: FileX2,
      active: !basketOpen && route === 'petition' && activePetition === 'cancellation',
      onClick: () => onSelectPetition('cancellation'),
    },
    {
      id: 'opposition',
      label: 'คัดค้าน',
      icon: ShieldAlert,
      active: !basketOpen && route === 'petition' && activePetition === 'opposition',
      onClick: () => onSelectPetition('opposition'),
    },
  ];

  return (
    <nav
      aria-label="แถบนำทางหลักบนมือถือ"
      className="pb-safe fixed inset-x-0 bottom-0 z-40 border-t border-[var(--border-hairline)] bg-[var(--bg-surface)]/95 backdrop-blur-md lg:hidden"
    >
      <div className="grid h-15 grid-cols-5 items-center px-1">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={tab.onClick}
              className={`relative flex h-full min-h-[44px] flex-col items-center justify-center gap-0.5 rounded-md transition-colors active:scale-95 ${
                tab.active
                  ? 'text-[var(--brand-primary)]'
                  : 'text-[var(--text-tertiary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {tab.active && (
                <span className="absolute top-0 h-0.5 w-8 rounded-full bg-[var(--brand-primary)]" />
              )}
              <Icon className="h-5 w-5" strokeWidth={tab.active ? 2.2 : 1.75} />
              <span className={`text-[10px] leading-none ${tab.active ? 'font-semibold' : 'font-medium'}`}>
                {tab.label}
              </span>
            </button>
          );
        })}

        {/* Citation Basket Tab in Thumb Zone */}
        <button
          type="button"
          onClick={onOpenBasket}
          className={`relative flex h-full min-h-[44px] flex-col items-center justify-center gap-0.5 rounded-md transition-colors active:scale-95 ${
            basketOpen
              ? 'text-[var(--brand-primary)]'
              : 'text-[var(--text-tertiary)] hover:text-[var(--text-primary)]'
          }`}
        >
          {basketOpen && (
            <span className="absolute top-0 h-0.5 w-8 rounded-full bg-[var(--brand-primary)]" />
          )}
          <span className="relative">
            <Briefcase className="h-5 w-5" strokeWidth={basketOpen ? 2.2 : 1.75} />
            {basketCount > 0 && (
              <span className="absolute -top-1.5 -right-2.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[var(--brand-primary)] px-1 font-mono text-[9px] font-semibold text-white tabular-nums dark:text-[#0E1116]">
                {basketCount > 99 ? '99+' : basketCount}
              </span>
            )}
          </span>
          <span className={`text-[10px] leading-none ${basketOpen ? 'font-semibold' : 'font-medium'}`}>
            ตะกร้า
          </span>
        </button>
      </div>
    </nav>
  );
};
