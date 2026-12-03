import { CalendarCheck, GraduationCap, Home, MessageSquare, Plus, User } from 'lucide-react';
import type { AppScreen, StudentProfile } from '../types/database';
import { DbStatusBadge } from './DbStatusBadge';

interface NavigationProps {
  activeScreen: AppScreen;
  onNavigate: (screen: AppScreen) => void;
  profile: StudentProfile;
  dbConnected?: boolean;
  unreadChatCount?: number;
  activeBookingCount?: number;
}

export function BottomNav({
  activeScreen,
  onNavigate,
  unreadChatCount = 1,
  activeBookingCount = 2,
}: NavigationProps) {
  const isTab = (tab: AppScreen) => {
    if (tab === 'home' && (activeScreen === 'home' || activeScreen === 'detail')) return true;
    return activeScreen === tab;
  };

  return (
    <nav
      aria-label="주요 메뉴"
      className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200/80 shadow-[0_-4px_20px_rgba(19,35,71,0.06)]"
    >
      <div className="max-w-lg mx-auto grid grid-cols-5 items-end h-[64px] px-2 pb-1.5">
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className={`flex flex-col items-center justify-center min-h-[48px] gap-0.5 transition-colors ${
            isTab('home') ? 'text-[#132347] font-semibold' : 'text-slate-400 hover:text-slate-600'
          }`}
        >
          <Home className="w-[21px] h-[21px]" strokeWidth={isTab('home') ? 2.4 : 1.9} />
          <span className="text-[11px] leading-none whitespace-nowrap">홈</span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('bookings')}
          className={`relative flex flex-col items-center justify-center min-h-[48px] gap-0.5 transition-colors ${
            isTab('bookings')
              ? 'text-[#132347] font-semibold'
              : 'text-slate-400 hover:text-slate-600'
          }`}
        >
          <div className="relative">
            <CalendarCheck
              className="w-[21px] h-[21px]"
              strokeWidth={isTab('bookings') ? 2.4 : 1.9}
            />
            {activeBookingCount > 0 && (
              <span className="absolute -top-1 -right-2 min-w-[15px] h-[15px] px-1 rounded-full bg-[#132347] text-white text-[9px] font-bold flex items-center justify-center tabular-nums">
                {activeBookingCount}
              </span>
            )}
          </div>
          <span className="text-[11px] leading-none whitespace-nowrap">내 예약</span>
        </button>

        <div className="flex flex-col items-center justify-end pb-0.5">
          <button
            type="button"
            onClick={() => onNavigate('create')}
            aria-label="모임 만들기"
            className="flex flex-col items-center group"
          >
            <span
              className={`w-[50px] h-[50px] -mt-5 rounded-full flex items-center justify-center shadow-lg transition-transform active:scale-95 ${
                isTab('create')
                  ? 'bg-[#e67a00] ring-4 ring-[#FF8A00]/25'
                  : 'bg-[#FF8A00] hover:bg-[#e67a00] ring-4 ring-white'
              } text-white`}
            >
              <Plus className="w-6 h-6" strokeWidth={2.6} />
            </span>
            <span
              className={`text-[11px] mt-1 leading-none whitespace-nowrap ${
                isTab('create') ? 'text-[#FF8A00] font-semibold' : 'text-slate-500 font-medium'
              }`}
            >
              모임 만들기
            </span>
          </button>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('chat')}
          className={`relative flex flex-col items-center justify-center min-h-[48px] gap-0.5 transition-colors ${
            isTab('chat') ? 'text-[#132347] font-semibold' : 'text-slate-400 hover:text-slate-600'
          }`}
        >
          <div className="relative">
            <MessageSquare className="w-[21px] h-[21px]" strokeWidth={isTab('chat') ? 2.4 : 1.9} />
            {unreadChatCount > 0 && (
              <span className="absolute -top-1 -right-1.5 w-2 h-2 rounded-full bg-[#FF8A00]" />
            )}
          </div>
          <span className="text-[11px] leading-none whitespace-nowrap">채팅</span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('profile')}
          className={`flex flex-col items-center justify-center min-h-[48px] gap-0.5 transition-colors ${
            isTab('profile')
              ? 'text-[#132347] font-semibold'
              : 'text-slate-400 hover:text-slate-600'
          }`}
        >
          <User className="w-[21px] h-[21px]" strokeWidth={isTab('profile') ? 2.4 : 1.9} />
          <span className="text-[11px] leading-none whitespace-nowrap">마이</span>
        </button>
      </div>
    </nav>
  );
}

export function DesktopSidebar({
  activeScreen,
  onNavigate,
  profile,
  dbConnected = false,
  activeBookingCount = 2,
}: NavigationProps) {
  const navItems: { id: AppScreen; label: string; icon: typeof Home; badge?: number }[] = [
    { id: 'home', label: '후문 매장 탐색', icon: Home },
    { id: 'bookings', label: '내 예약 및 정산', icon: CalendarCheck, badge: activeBookingCount },
    { id: 'chat', label: '사장님 1:1 채팅', icon: MessageSquare },
    { id: 'profile', label: '마이 프로필 & 신뢰도', icon: User },
  ];

  return (
    <aside className="hidden lg:flex lg:flex-col lg:w-68 lg:shrink-0 lg:sticky lg:top-0 lg:h-screen bg-white border-r border-slate-200/80 px-5 py-6 justify-between">
      <div>
        <div className="flex items-center justify-between gap-2 mb-7">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="flex items-center gap-2.5 text-left group"
          >
            <div className="w-10 h-10 rounded-xl bg-[#132347] text-white flex items-center justify-center shadow-sm">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div>
              <div className="text-lg font-extrabold tracking-tight text-[#132347] whitespace-nowrap">
                후문모여
              </div>
              <div className="text-xs text-slate-500 whitespace-nowrap">
                인하대 후문 단체예약
              </div>
            </div>
          </button>
          <DbStatusBadge connected={dbConnected} />
        </div>

        <button
          type="button"
          onClick={() => onNavigate('create')}
          className="w-full min-h-[46px] px-4 py-3 rounded-xl bg-[#FF8A00] hover:bg-[#e67a00] text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-sm shadow-[#FF8A00]/20 transition-colors mb-6 whitespace-nowrap"
        >
          <Plus className="w-4 h-4" strokeWidth={2.6} />
          <span>한 번에 견적 요청하기</span>
        </button>

        <nav className="space-y-1.5" aria-label="데스크톱 사이드 메뉴">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active =
              activeScreen === item.id || (item.id === 'home' && activeScreen === 'detail');
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`w-full min-h-[44px] px-3.5 py-2.5 rounded-xl flex items-center justify-between text-sm transition-colors ${
                  active
                    ? 'bg-[#EEF1FC] text-[#132347] font-semibold'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 font-medium'
                }`}
              >
                <span className="flex items-center gap-3 whitespace-nowrap">
                  <Icon className="w-[18px] h-[18px]" />
                  <span>{item.label}</span>
                </span>
                {item.badge !== undefined && item.badge > 0 && (
                  <span className="px-2 py-0.5 rounded-full bg-[#132347] text-white text-[11px] font-semibold tabular-nums">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      <div className="pt-5 border-t border-slate-100">
        <button
          type="button"
          onClick={() => onNavigate('profile')}
          className="w-full flex items-center gap-3 p-2.5 rounded-xl hover:bg-slate-50 transition-colors text-left"
        >
          <img
            src={profile.avatar_url}
            alt={profile.name}
            referrerPolicy="no-referrer"
            className="w-10 h-10 rounded-full object-cover border border-slate-200 shrink-0"
          />
          <div className="min-w-0 flex-1">
            <div className="text-sm font-semibold text-slate-900 truncate">{profile.name}</div>
            <div className="text-xs text-[#0F8A5F] font-medium truncate">
              {profile.campus} 인증 완료 · {profile.promise_grade}
            </div>
          </div>
        </button>
      </div>
    </aside>
  );
}
