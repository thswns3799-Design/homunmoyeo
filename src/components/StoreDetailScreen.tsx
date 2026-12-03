import { useState } from 'react';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Flame,
  Heart,
  MapPin,
  Map as MapIcon,
  Share2,
  ShieldCheck,
  Star,
  X,
} from 'lucide-react';
import type { ConfirmedBooking, Store, StudentProfile } from '../types/database';
import { getFallbackStoreImage } from '../data/seedData';
import { DbStatusBadge } from './DbStatusBadge';

interface StoreDetailScreenProps {
  store: Store;
  profile: StudentProfile;
  dbConnected: boolean;
  onBack: () => void;
  onConfirmBooking: (booking: ConfirmedBooking) => void;
  onOpenChat: (store: Store) => void;
}

const DAYS = ['오늘 목', '내일 금', '토', '일'];
const TIMES = ['17:30', '18:30', '19:00', '20:30'];

export function StoreDetailScreen({
  store,
  profile,
  dbConnected,
  onBack,
  onConfirmBooking,
  onOpenChat,
}: StoreDetailScreenProps) {
  const seatOptions = [
    {
      id: 'room',
      title: store.room_type,
      desc: `최소 10명 ~ 최대 ${Math.min(store.max_capacity, 20)}명 · 단독 문 닫힘`,
    },
    {
      id: 'hall',
      title: `${store.max_capacity}인 홀 단체 연결석`,
      desc: `최대 ${store.max_capacity}명 수용 · 대형 스크린 및 단체 테이블`,
    },
  ];

  const menuOptions = [
    {
      id: 'basic',
      title: '인하인 개총 실속 4인 세트',
      desc: '메인 2 + 사이드 2 + 음료 · 테이블당 기본 구성',
      price: store.price_per_person_krw,
    },
    {
      id: 'unlimited',
      title: '뒤풀이 무제한 하이볼·안주 세트',
      desc: '시그니처 하이볼 무제한(2시간) + 대표 안주 3종',
      price: store.price_per_person_krw + 4000,
    },
  ];

  const [selectedSeat, setSelectedSeat] = useState(seatOptions[0].id);
  const [selectedMenu, setSelectedMenu] = useState(menuOptions[0].id);
  const [selectedDay, setSelectedDay] = useState('내일 금');
  const [selectedTime, setSelectedTime] = useState('19:00');
  const [liked, setLiked] = useState(false);
  const [showMapModal, setShowMapModal] = useState(false);
  const [showPaySheet, setShowPaySheet] = useState(false);
  const [payMethod, setPayMethod] = useState<'kakaopay' | 'tosspay'>('kakaopay');
  const [toast, setToast] = useState<string | null>(null);

  const depositAmount = profile.promise_grade === 'A+' ? 50000 : 50000;
  const activeSeat = seatOptions.find((s) => s.id === selectedSeat) ?? seatOptions[0];
  const activeMenu = menuOptions.find((m) => m.id === selectedMenu) ?? menuOptions[0];
  const imgSrc = store.image_url || getFallbackStoreImage(store.category);

  const handleShare = async () => {
    try {
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(`${store.name} (${store.location_zone}) - 후문모여`);
      }
      setToast('매장 링크가 복사되었습니다.');
      setTimeout(() => setToast(null), 2200);
    } catch {
      setToast('링크 복사가 완료되었습니다.');
      setTimeout(() => setToast(null), 2200);
    }
  };

  const handleFinalizePayment = () => {
    const confirmedHeadcount = 20;
    const newBooking: ConfirmedBooking = {
      id: `bk-${Date.now()}`,
      meetup_name: `${profile.department.split(' ')[1] ?? '학과'} 단체 모임`,
      store_id: store.id,
      store_name: store.name,
      store_image: imgSrc,
      date_label: `${selectedDay} ${selectedTime}`,
      room_label: activeSeat.title,
      confirmed_headcount: confirmedHeadcount,
      deposit_krw: depositAmount,
      settled_count: 1,
      total_count: confirmedHeadcount,
      collected_krw: activeMenu.price,
      target_krw: activeMenu.price * confirmedHeadcount,
      d_day_label: selectedDay.includes('오늘') ? 'D-Day' : 'D-1',
      status: '진행 중',
    };
    setShowPaySheet(false);
    onConfirmBooking(newBooking);
  };

  return (
    <div className="pb-28 bg-[#F5F6FA] min-h-screen">
      {/* Hero Media Header */}
      <div className="relative max-w-5xl mx-auto lg:pt-4 lg:px-6">
        <div className="relative h-64 sm:h-80 lg:rounded-3xl overflow-hidden bg-slate-900">
          <img
            src={imgSrc}
            alt={store.name}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/15 to-black/25" />

          {/* Top Floating Controls */}
          <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onBack}
                aria-label="뒤로 가기"
                className="w-11 h-11 rounded-full bg-white/95 backdrop-blur-md text-slate-900 flex items-center justify-center shadow-sm hover:bg-white"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <DbStatusBadge connected={dbConnected} />
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleShare}
                aria-label="공유하기"
                className="w-11 h-11 rounded-full bg-white/95 backdrop-blur-md text-slate-900 flex items-center justify-center shadow-sm hover:bg-white"
              >
                <Share2 className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setLiked((v) => !v)}
                aria-label="찜하기"
                className="w-11 h-11 rounded-full bg-white/95 backdrop-blur-md flex items-center justify-center shadow-sm hover:bg-white"
              >
                <Heart
                  className={`w-5 h-5 ${
                    liked ? 'text-rose-500 fill-rose-500' : 'text-slate-700'
                  }`}
                />
              </button>
            </div>
          </div>

          {/* Bottom Overlay Info */}
          <div className="absolute bottom-3.5 left-3.5 right-3.5 flex items-center justify-between gap-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-black/65 backdrop-blur-md text-white text-xs font-medium truncate max-w-[80%]">
              <MapPin className="w-3.5 h-3.5 text-[#FF9E2C] shrink-0" />
              <span className="truncate">{store.location_zone}</span>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-black/65 text-white text-[11px] font-semibold tabular-nums">
              1 / 6
            </span>
          </div>
        </div>
      </div>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 pt-4 grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Left Column: Store Info, Seat Selection, Menus */}
        <div className="lg:col-span-7 space-y-4">
          {/* Store Summary Card */}
          <section className="bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-5 space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h1 className="text-xl font-extrabold text-slate-900 tracking-tight">
                  {store.name}
                </h1>
                <div className="flex items-center gap-1.5 mt-1 text-xs sm:text-[13px]">
                  <Star className="w-4 h-4 text-[#FF8A00] fill-[#FF8A00]" />
                  <span className="font-bold text-slate-900 tabular-nums">
                    {Number(store.rating).toFixed(1)}
                  </span>
                  <span className="text-slate-500">(인하대 인증 리뷰 128개)</span>
                  <span className="text-slate-300">·</span>
                  <span className="text-slate-600 font-medium">{store.category}</span>
                </div>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-[#E6F7EF] text-[#0F8A5F] text-[11px] font-bold shrink-0">
                제휴 인증
              </span>
            </div>

            <div className="rounded-xl bg-slate-50 border border-slate-100 p-3 flex items-center justify-between gap-3">
              <div className="text-xs text-slate-600 leading-relaxed">
                <div className="font-medium text-slate-800">{store.location_zone}</div>
                <div className="text-slate-500 mt-0.5">
                  최대 {store.max_capacity}명 수용 · {store.room_type}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowMapModal(true)}
                className="min-h-[36px] px-3 py-1.5 rounded-lg bg-[#EEF1FC] text-[#132347] text-xs font-semibold flex items-center gap-1 shrink-0 hover:bg-[#dfe5fb]"
              >
                <MapIcon className="w-3.5 h-3.5" />
                <span>지도 보기</span>
              </button>
            </div>
          </section>

          {/* Seat Configuration */}
          <section className="bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-5 space-y-3">
            <h2 className="text-[15px] font-bold text-slate-900">단체석 · 룸 좌석 구성</h2>
            <div className="space-y-2.5">
              {seatOptions.map((opt) => {
                const active = selectedSeat === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setSelectedSeat(opt.id)}
                    className={`w-full rounded-xl p-3.5 text-left flex items-center justify-between gap-3 border transition-all ${
                      active
                        ? 'bg-[#132347] border-[#132347] text-white shadow-sm'
                        : 'bg-white border-slate-200 text-slate-900 hover:border-slate-300'
                    }`}
                  >
                    <div>
                      <div className="text-sm font-bold">{opt.title}</div>
                      <div
                        className={`text-xs mt-0.5 ${
                          active ? 'text-slate-300' : 'text-slate-500'
                        }`}
                      >
                        {opt.desc}
                      </div>
                    </div>
                    <span
                      className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 border ${
                        active ? 'bg-white border-white text-[#132347]' : 'border-slate-300'
                      }`}
                    >
                      {active && <Check className="w-3 h-3" strokeWidth={3} />}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Student Set Menu */}
          <section className="bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-[15px] font-bold text-slate-900">학생 전용 단체 세트 메뉴</h2>
              <span className="px-2.5 py-0.5 rounded-full bg-[#EEF1FC] text-[#132347] text-[11px] font-bold">
                인하인 15%↓
              </span>
            </div>
            <div className="space-y-2.5">
              {menuOptions.map((menu) => {
                const active = selectedMenu === menu.id;
                return (
                  <button
                    key={menu.id}
                    type="button"
                    onClick={() => setSelectedMenu(menu.id)}
                    className={`w-full rounded-xl p-3.5 text-left flex items-start gap-3 border transition-all ${
                      active
                        ? 'border-2 border-[#132347] bg-white'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <span
                      className={`mt-0.5 w-5 h-5 rounded-full border flex items-center justify-center shrink-0 ${
                        active ? 'border-[#132347]' : 'border-slate-300'
                      }`}
                    >
                      {active && <span className="w-2.5 h-2.5 rounded-full bg-[#132347]" />}
                    </span>
                    <div className="flex-1">
                      <div className="text-sm font-bold text-slate-900">{menu.title}</div>
                      <p className="text-xs text-slate-500 mt-0.5">{menu.desc}</p>
                      <div className="text-sm font-extrabold text-[#132347] mt-1.5 tabular-nums">
                        1인당 예상 {menu.price.toLocaleString()}원
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        </div>

        {/* Right Column: Schedule & Deposit Assurance */}
        <div className="lg:col-span-5 space-y-4">
          {/* Date & Time Picker */}
          <section className="bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-5 space-y-3">
            <h2 className="text-[15px] font-bold text-slate-900">날짜 및 시간 선택</h2>
            <div className="grid grid-cols-4 gap-2">
              {DAYS.map((day) => {
                const active = selectedDay === day;
                return (
                  <button
                    key={day}
                    type="button"
                    onClick={() => setSelectedDay(day)}
                    className={`min-h-[40px] rounded-xl text-xs font-semibold border transition-colors ${
                      active
                        ? 'bg-[#132347] border-[#132347] text-white'
                        : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                    }`}
                  >
                    {day}
                  </button>
                );
              })}
            </div>
            <div className="grid grid-cols-4 gap-2">
              {TIMES.map((time) => {
                const active = selectedTime === time;
                return (
                  <button
                    key={time}
                    type="button"
                    onClick={() => setSelectedTime(time)}
                    className={`min-h-[40px] rounded-xl text-xs font-semibold tabular-nums border transition-colors ${
                      active
                        ? 'bg-[#132347] border-[#132347] text-white'
                        : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                    }`}
                  >
                    {time}
                  </button>
                );
              })}
            </div>

            <div className="rounded-xl bg-[#FFF4E8] px-3.5 py-2.5 flex items-center gap-2 text-xs font-medium text-[#9A4D00]">
              <Flame className="w-4 h-4 text-[#FF8A00] shrink-0" />
              <span>
                {store.urgency_badge
                  ? `${store.urgency_badge} · 지금 4개 학과가 조회 중입니다`
                  : `${selectedDay} ${selectedTime} 단체석 예약 가능 · 지금 4개 학과가 조회 중입니다`}
              </span>
            </div>
          </section>

          {/* Deposit Info Card */}
          <section className="bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-5 space-y-3">
            <h2 className="text-[15px] font-bold text-slate-900">예약금 결제 안내</h2>
            <div>
              <div className="text-lg font-extrabold text-[#132347] tabular-nums">
                총무 예약금 {depositAmount.toLocaleString()}원
              </div>
              <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
                예상 인원 20명 기준 1인당 {(depositAmount / 20).toLocaleString()}원 · 카카오페이 / 토스페이
              </p>
            </div>

            <div className="rounded-xl bg-[#EEF1FC]/75 p-3.5 space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#132347]">
                <ShieldCheck className="w-4 h-4 text-[#132347]" />
                <span>결제 전 안심 보장</span>
              </div>
              <ul className="space-y-1.5 text-xs text-slate-700">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#10A36C] shrink-0 mt-0.5" />
                  <span>모임 24시간 전까지 인원 변경 및 100% 전액 환불 보장</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#10A36C] shrink-0 mt-0.5" />
                  <span>당일 매장 최종 결제 금액에서 예약금 50,000원 전액 차감</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#10A36C] shrink-0 mt-0.5" />
                  <span>사장님 예약 미승인 시 1분 내 자동 즉시 환불</span>
                </li>
              </ul>
            </div>

            <button
              type="button"
              onClick={() => onOpenChat(store)}
              className="w-full min-h-[42px] rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
            >
              결제 전 사장님과 1:1 조건 조율하기
            </button>
          </section>
        </div>
      </main>

      {/* Sticky Bottom Payment Bar */}
      <div className="fixed bottom-0 left-0 right-0 z-30 bg-white/95 backdrop-blur-md border-t border-slate-200/80 px-4 py-3">
        <div className="max-w-5xl mx-auto flex items-center justify-between gap-4">
          <div className="shrink-0">
            <div className="text-[11px] text-slate-500">총무 예약금</div>
            <div className="text-lg font-extrabold text-[#132347] tabular-nums leading-tight">
              {depositAmount.toLocaleString()}원
            </div>
          </div>
          <button
            type="button"
            onClick={() => setShowPaySheet(true)}
            className="flex-1 max-w-md min-h-[48px] px-5 rounded-2xl bg-[#FF8A00] hover:bg-[#e67a00] active:scale-[0.99] text-[#111827] font-bold text-sm sm:text-[15px] shadow-md shadow-[#FF8A00]/20 transition-all whitespace-nowrap"
          >
            단체 예약 및 예약금 결제하기
          </button>
        </div>
      </div>

      {/* Location Map Modal */}
      {showMapModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-white w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-slate-900">후문 도보 위치 안내</h3>
              <button
                type="button"
                onClick={() => setShowMapModal(false)}
                className="w-9 h-9 rounded-full bg-slate-100 flex items-center justify-center text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="rounded-2xl bg-[#EEF1FC] p-4 border border-slate-200 space-y-3">
              <div className="flex items-center justify-between text-xs font-semibold text-[#132347]">
                <span>인하대 후문 정류장</span>
                <span>도보 약 2~4분</span>
              </div>
              <svg viewBox="0 0 320 140" className="w-full h-36 rounded-xl bg-white border border-slate-200">
                <path d="M 20 110 L 140 110 L 210 55 L 285 55" stroke="#132347" strokeWidth="4" fill="none" strokeDasharray="6 4" />
                <circle cx="24" cy="110" r="8" fill="#132347" />
                <text x="16" y="132" fontSize="11" fill="#334155" fontWeight="600">인하대 후문</text>
                <rect x="118" y="95" width="44" height="16" rx="4" fill="#E2E8F0" />
                <text x="124" y="106" fontSize="9" fill="#475569">GS25</text>
                <circle cx="285" cy="55" r="10" fill="#FF8A00" />
                <text x="210" y="36" fontSize="11" fill="#132347" fontWeight="700">{store.name}</text>
              </svg>
              <p className="text-xs text-slate-600">{store.location_zone}</p>
            </div>
            <button
              type="button"
              onClick={() => setShowMapModal(false)}
              className="w-full min-h-[44px] rounded-xl bg-[#132347] text-white text-sm font-semibold"
            >
              확인
            </button>
          </div>
        </div>
      )}

      {/* Payment Confirmation Bottom Sheet */}
      {showPaySheet && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center">
          <div className="bg-white w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl p-5 space-y-4">
            <div className="w-10 h-1.5 bg-slate-200 rounded-full mx-auto sm:hidden" />
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-slate-900">예약금 결제 확인</h3>
              <button
                type="button"
                onClick={() => setShowPaySheet(false)}
                className="w-9 h-9 rounded-full bg-slate-100 flex items-center justify-center text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="rounded-2xl bg-slate-50 p-3.5 text-xs space-y-1.5">
              <div className="font-bold text-sm text-slate-900">{store.name}</div>
              <div className="text-slate-600">
                일정: {selectedDay} {selectedTime} · {activeSeat.title}
              </div>
              <div className="text-slate-600">
                세트: {activeMenu.title} (1인당 {activeMenu.price.toLocaleString()}원)
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setPayMethod('kakaopay')}
                className={`min-h-[44px] rounded-xl border text-xs font-bold ${
                  payMethod === 'kakaopay'
                    ? 'border-[#132347] bg-[#FFF9C4]/50 text-[#132347]'
                    : 'border-slate-200 text-slate-600'
                }`}
              >
                카카오페이 결제
              </button>
              <button
                type="button"
                onClick={() => setPayMethod('tosspay')}
                className={`min-h-[44px] rounded-xl border text-xs font-bold ${
                  payMethod === 'tosspay'
                    ? 'border-[#132347] bg-[#EEF1FC] text-[#132347]'
                    : 'border-slate-200 text-slate-600'
                }`}
              >
                토스페이 결제
              </button>
            </div>

            <button
              type="button"
              onClick={handleFinalizePayment}
              className="w-full min-h-[48px] rounded-2xl bg-[#FF8A00] hover:bg-[#e67a00] text-[#111827] font-bold text-sm"
            >
              {depositAmount.toLocaleString()}원 결제하고 예약 확정하기
            </button>
          </div>
        </div>
      )}

      {toast && (
        <div className="fixed bottom-20 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-full bg-[#132347] text-white text-xs font-semibold shadow-lg">
          {toast}
        </div>
      )}
    </div>
  );
}
