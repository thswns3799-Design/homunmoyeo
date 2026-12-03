import { useMemo, useState } from 'react';
import {
  Beer,
  Bell,
  ChevronDown,
  DoorOpen,
  Flame,
  MapPin,
  PartyPopper,
  Search,
  Sparkles,
  Star,
  Tag,
  Utensils,
  Soup,
  Zap,
} from 'lucide-react';
import type { Store, StoreCategory, StudentProfile } from '../types/database';
import { getFallbackStoreImage, STORE_TRUST_TAGS } from '../data/seedData';
import { DbStatusBadge } from './DbStatusBadge';

interface HomeScreenProps {
  stores: Store[];
  loading: boolean;
  profile: StudentProfile;
  dbConnected: boolean;
  onSelectStore: (store: Store) => void;
  onQuickMeetup: (meetupType: string) => void;
  onGoBookings: () => void;
}

const CATEGORIES: { label: StoreCategory; icon: typeof Beer }[] = [
  { label: '호프/술집', icon: Beer },
  { label: '고깃집', icon: Flame },
  { label: '포차/이자카야', icon: Soup },
  { label: '밥집/한식·분식', icon: Utensils },
  { label: '대형룸/단체석', icon: DoorOpen },
];

const HEADCOUNT_OPTIONS = [
  { label: '전체 인원', min: 0 },
  { label: '인원 10명+', min: 10 },
  { label: '인원 15명+', min: 15 },
  { label: '인원 20명+', min: 20 },
  { label: '인원 30명+', min: 30 },
];

const TIME_OPTIONS = ['오늘·금 19:00', '내일·토 19:00', '주말·일 18:00', '전체 시간'];

const BUDGET_OPTIONS = [
  { label: '전체 예산', max: 999999 },
  { label: '1인당 1.5만원 이하', max: 15000 },
  { label: '1인당 2만원 이하', max: 20000 },
  { label: '1인당 3만원 이하', max: 30000 },
];

const ZONES = ['인하대 후문 문화의거리', '후문 사거리 방면', '인하공전 연결 골목'];

export function HomeScreen({
  stores,
  loading,
  profile,
  dbConnected,
  onSelectStore,
  onQuickMeetup,
  onGoBookings,
}: HomeScreenProps) {
  const [zone, setZone] = useState(ZONES[0]);
  const [zoneMenuOpen, setZoneMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<StoreCategory | '전체'>('전체');
  const [minHeadcount, setMinHeadcount] = useState(15);
  const [selectedTime, setSelectedTime] = useState(TIME_OPTIONS[0]);
  const [maxBudget, setMaxBudget] = useState(20000);

  const filteredStores = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return stores.filter((store) => {
      if (selectedCategory !== '전체' && store.category !== selectedCategory) {
        return false;
      }
      if (minHeadcount > 0 && store.max_capacity < minHeadcount) {
        return false;
      }
      if (maxBudget < 999999 && store.price_per_person_krw > maxBudget) {
        return false;
      }
      if (q) {
        const hay =
          `${store.name} ${store.category} ${store.location_zone} ${store.room_type}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [stores, selectedCategory, minHeadcount, maxBudget, searchQuery]);

  const cycleHeadcount = () => {
    const idx = HEADCOUNT_OPTIONS.findIndex((o) => o.min === minHeadcount);
    const next = HEADCOUNT_OPTIONS[(idx + 1) % HEADCOUNT_OPTIONS.length];
    setMinHeadcount(next.min);
  };

  const cycleTime = () => {
    const idx = TIME_OPTIONS.indexOf(selectedTime);
    setSelectedTime(TIME_OPTIONS[(idx + 1) % TIME_OPTIONS.length]);
  };

  const cycleBudget = () => {
    const idx = BUDGET_OPTIONS.findIndex((o) => o.max === maxBudget);
    const next = BUDGET_OPTIONS[(idx + 1) % BUDGET_OPTIONS.length];
    setMaxBudget(next.max);
  };

  const currentHeadcountLabel =
    minHeadcount === 0
      ? '전체 인원'
      : `인원 ${minHeadcount}명`;
  const currentBudgetLabel =
    BUDGET_OPTIONS.find((b) => b.max === maxBudget)?.label ?? '1인당 2만원 이하';

  return (
    <div className="pb-24 lg:pb-12">
      {/* Top Location & Notification Header */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200/70">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-3">
          <div className="relative">
            <button
              type="button"
              onClick={() => setZoneMenuOpen((v) => !v)}
              className="flex items-center gap-1.5 text-left group min-h-[32px]"
            >
              <MapPin className="w-4 h-4 text-[#132347] shrink-0" />
              <span className="text-[16px] sm:text-[17px] font-extrabold text-[#132347] tracking-tight whitespace-nowrap">
                {zone}
              </span>
              <ChevronDown className="w-4 h-4 text-slate-500 group-hover:text-slate-800" />
            </button>
            <div className="mt-1 inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#E6F7EF] text-[#0F8A5F] text-[11px] font-semibold">
              <span className="w-1.5 h-1.5 rounded-full bg-[#10A36C]" />
              <span>{profile.campus === '인하대학교' ? '인하대 재학생 인증됨' : '인하공전 재학생 인증됨'}</span>
            </div>

            {zoneMenuOpen && (
              <div className="absolute left-0 top-10 z-40 w-56 bg-white rounded-xl border border-slate-200 shadow-lg py-1.5">
                {ZONES.map((z) => (
                  <button
                    key={z}
                    type="button"
                    onClick={() => {
                      setZone(z);
                      setZoneMenuOpen(false);
                    }}
                    className={`w-full px-3.5 py-2 text-left text-xs font-medium hover:bg-slate-50 ${
                      z === zone ? 'text-[#132347] font-bold bg-[#EEF1FC]/50' : 'text-slate-700'
                    }`}
                  >
                    {z}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="relative flex items-center gap-2">
            <DbStatusBadge connected={dbConnected} />
            <button
              type="button"
              onClick={() => setNotifOpen((v) => !v)}
              aria-label="알림 보기"
              className="w-11 h-11 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-700 hover:bg-slate-50 relative"
            >
              <Bell className="w-5 h-5" />
              <span className="absolute top-2.5 right-2.5 w-2 h-2 rounded-full bg-[#FF8A00]" />
            </button>

            {notifOpen && (
              <div className="absolute right-0 top-12 z-40 w-72 bg-white rounded-2xl border border-slate-200 shadow-xl p-3.5 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-900">실시간 예약·견적 알림</span>
                  <button
                    type="button"
                    onClick={() => {
                      setNotifOpen(false);
                      onGoBookings();
                    }}
                    className="text-[11px] font-semibold text-[#FF8A00]"
                  >
                    전체 보기
                  </button>
                </div>
                <div className="p-2.5 rounded-xl bg-[#EEF1FC]/70 text-xs text-slate-700 space-y-1">
                  <div className="font-semibold text-[#132347]">비룡포차 인하대후문점</div>
                  <p>사장님 확정 견적서가 도착했습니다 (계란찜+음료 3병 서비스).</p>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-50 text-xs text-slate-700 space-y-1">
                  <div className="font-semibold text-slate-900">공과대학 학생회 복지국 회식</div>
                  <p>조건 맞는 매장 3곳에서 서비스 제안을 보냈습니다.</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 pt-4 space-y-6">
        {/* Search Input */}
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="개총 술집, 20인 대형룸, 가성비 고깃집 검색"
            className="w-full h-12 pl-10 pr-4 rounded-2xl bg-white border border-slate-200/90 text-sm text-slate-900 placeholder:text-slate-400 shadow-xs focus:outline-none focus:border-[#132347]"
          />
        </div>

        {/* Interactive Filter Chips */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
          <button
            type="button"
            onClick={cycleHeadcount}
            className={`min-h-[38px] px-3.5 py-2 rounded-full text-xs font-semibold flex items-center gap-1 whitespace-nowrap shrink-0 transition-colors ${
              minHeadcount > 0
                ? 'bg-[#132347] text-white'
                : 'bg-white border border-slate-200 text-slate-700'
            }`}
          >
            <span className="tabular-nums">{currentHeadcountLabel}</span>
            <ChevronDown className="w-3.5 h-3.5 opacity-80" />
          </button>

          <button
            type="button"
            onClick={cycleTime}
            className="min-h-[38px] px-3.5 py-2 rounded-full bg-white border border-slate-200 text-slate-700 text-xs font-medium flex items-center gap-1 whitespace-nowrap shrink-0 hover:border-slate-300"
          >
            <span className="tabular-nums">{selectedTime}</span>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
          </button>

          <button
            type="button"
            onClick={cycleBudget}
            className={`min-h-[38px] px-3.5 py-2 rounded-full text-xs font-medium flex items-center gap-1 whitespace-nowrap shrink-0 transition-colors ${
              maxBudget < 999999
                ? 'bg-white border border-[#132347] text-[#132347] font-semibold'
                : 'bg-white border border-slate-200 text-slate-700'
            }`}
          >
            <span className="tabular-nums">{currentBudgetLabel}</span>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
          </button>

          {(selectedCategory !== '전체' || minHeadcount > 0 || maxBudget < 999999 || searchQuery) && (
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('전체');
                setMinHeadcount(0);
                setMaxBudget(999999);
                setSearchQuery('');
              }}
              className="min-h-[38px] px-3 py-2 rounded-full bg-slate-100 text-slate-600 text-xs font-medium whitespace-nowrap shrink-0 hover:bg-slate-200"
            >
              초기화
            </button>
          )}
        </div>

        {/* 5 Category Circle Icons */}
        <section aria-label="매장 카테고리">
          <div className="grid grid-cols-5 gap-2 sm:gap-4">
            {CATEGORIES.map((cat) => {
              const Icon = cat.icon;
              const isActive = selectedCategory === cat.label;
              const isFeaturedDefault = cat.label === '대형룸/단체석' && selectedCategory === '전체';
              return (
                <button
                  key={cat.label}
                  type="button"
                  onClick={() =>
                    setSelectedCategory((prev) => (prev === cat.label ? '전체' : cat.label))
                  }
                  className="flex flex-col items-center gap-1.5 group min-h-[72px]"
                >
                  <span
                    className={`w-12 h-12 sm:w-14 sm:h-14 rounded-full flex items-center justify-center border transition-all ${
                      isActive
                        ? 'bg-[#132347] text-white border-[#132347] shadow-sm'
                        : isFeaturedDefault
                          ? 'bg-[#EEF1FC] text-[#132347] border-[#DCE2FA] group-hover:border-[#132347]/40'
                          : 'bg-white text-slate-700 border-slate-200/80 group-hover:border-slate-300'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                  </span>
                  <span
                    className={`text-[11px] sm:text-xs text-center leading-tight ${
                      isActive ? 'text-[#132347] font-bold' : 'text-slate-700 font-medium'
                    }`}
                  >
                    {cat.label}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Popular Campus Meetups */}
        <section>
          <h2 className="text-[16px] sm:text-lg font-extrabold text-slate-900 mb-3">
            지금 후문에서 가장 인기 있는 모임
          </h2>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => onQuickMeetup('개강총회')}
              className="bg-white rounded-2xl border border-slate-200/80 p-3.5 text-left hover:border-[#132347]/30 transition-colors"
            >
              <div className="flex items-center justify-between mb-2">
                <PartyPopper className="w-5 h-5 text-[#132347]" />
                <span className="px-2 py-0.5 rounded-full bg-[#FFF3E0] text-[#D97706] text-[11px] font-bold">
                  인기
                </span>
              </div>
              <div className="text-sm font-bold text-slate-900">개강총회 추천</div>
              <p className="text-xs text-slate-500 mt-1 leading-snug">
                지난주 인하대 14개 학과 예약
              </p>
            </button>

            <button
              type="button"
              onClick={() => onQuickMeetup('종강총회')}
              className="bg-white rounded-2xl border border-slate-200/80 p-3.5 text-left hover:border-[#132347]/30 transition-colors"
            >
              <div className="flex items-center justify-between mb-2">
                <Tag className="w-5 h-5 text-[#132347]" />
                <span className="px-2 py-0.5 rounded-full bg-[#EEF1FC] text-[#3B4A8B] text-[11px] font-bold tabular-nums">
                  최대 18%
                </span>
              </div>
              <div className="text-sm font-bold text-slate-900">종강총회 특가</div>
              <p className="text-xs text-slate-500 mt-1 leading-snug">
                이번 주 공과대 9팀 예약 완료
              </p>
            </button>
          </div>
        </section>

        {/* Stores Feed */}
        <section>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-[16px] sm:text-lg font-extrabold text-slate-900">
              {minHeadcount > 0
                ? `${minHeadcount}명 이상 바로 예약 가능한 매장`
                : '후문 제휴 단체 예약 가능 매장'}
            </h2>
            <span className="text-xs font-medium text-slate-500 tabular-nums">
              총 {filteredStores.length}곳
            </span>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[1, 2, 3, 4].map((n) => (
                <div
                  key={n}
                  className="bg-white rounded-2xl border border-slate-200/70 overflow-hidden animate-pulse"
                >
                  <div className="h-44 bg-slate-200" />
                  <div className="p-4 space-y-2.5">
                    <div className="h-4 bg-slate-200 rounded w-2/3" />
                    <div className="h-3 bg-slate-100 rounded w-1/2" />
                    <div className="h-3 bg-slate-100 rounded w-3/4" />
                  </div>
                </div>
              ))}
            </div>
          ) : filteredStores.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200/80 p-8 text-center space-y-3">
              <Sparkles className="w-8 h-8 text-[#FF8A00] mx-auto" />
              <div className="text-sm font-bold text-slate-900">
                조건에 맞는 매장이 없습니다
              </div>
              <p className="text-xs text-slate-500">
                필터를 완화하거나, 원하는 인원·예산으로 한 번에 견적을 요청해 보세요.
              </p>
              <div className="flex items-center justify-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCategory('전체');
                    setMinHeadcount(0);
                    setMaxBudget(999999);
                    setSearchQuery('');
                  }}
                  className="min-h-[40px] px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  전체 매장 보기
                </button>
                <button
                  type="button"
                  onClick={() => onQuickMeetup('개강총회')}
                  className="min-h-[40px] px-4 py-2 rounded-xl bg-[#FF8A00] text-white text-xs font-semibold hover:bg-[#e67a00]"
                >
                  한 번에 견적 요청
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredStores.map((store) => {
                const imgSrc = store.image_url || getFallbackStoreImage(store.category);
                const trustTag =
                  STORE_TRUST_TAGS[store.id] || '인하대 재학생 제휴 · 단체 예약 보장';
                const isMintTag = store.rating >= 4.9;
                return (
                  <article
                    key={store.id}
                    onClick={() => onSelectStore(store)}
                    className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-xs hover:shadow-md transition-shadow cursor-pointer flex flex-col"
                  >
                    {/* Store Image & Urgency Badge */}
                    <div className="relative h-48 bg-slate-100 overflow-hidden">
                      <img
                        src={imgSrc}
                        alt={store.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover transition-transform duration-300 hover:scale-[1.02]"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-transparent pointer-events-none" />

                      {store.urgency_badge && (
                        <div className="absolute top-3 right-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FF8A00] text-white text-[11px] font-bold shadow-sm">
                          <Zap className="w-3 h-3 fill-current" />
                          <span>{store.urgency_badge}</span>
                        </div>
                      )}
                    </div>

                    {/* Store Info */}
                    <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                      <div className="space-y-1.5">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="text-[16px] font-extrabold text-slate-900 leading-snug">
                            {store.name}{' '}
                            <span className="text-slate-400 font-semibold">·</span>{' '}
                            <span className="text-[14px] font-bold text-slate-700">
                              {store.category}
                            </span>
                          </h3>
                          <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-900 shrink-0 tabular-nums pt-0.5">
                            <Star className="w-3.5 h-3.5 text-[#FF8A00] fill-[#FF8A00]" />
                            {Number(store.rating).toFixed(1)}
                          </span>
                        </div>

                        <p className="text-xs text-slate-500 leading-snug">{store.location_zone}</p>

                        <p className="text-[13px] font-semibold text-slate-800 tabular-nums">
                          최대 {store.max_capacity}명 수용 · {store.room_type}
                        </p>
                      </div>

                      <div className="pt-3 border-t border-slate-100 space-y-2">
                        <div className="text-[15px] font-extrabold text-[#132347] tabular-nums">
                          학생 단체 세트 1인당 {store.price_per_person_krw.toLocaleString()}원~
                        </div>

                        <div>
                          <span
                            className={`inline-block px-2.5 py-1 rounded-lg text-[11px] font-semibold ${
                              isMintTag
                                ? 'bg-[#E6F7EF] text-[#0F8A5F]'
                                : 'bg-[#EEF1FC] text-[#3B4A8B]'
                            }`}
                          >
                            {trustTag}
                          </span>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
