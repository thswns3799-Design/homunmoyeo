import { useMemo, useState } from 'react';
import {
  BellRing,
  CheckCircle2,
  MessageSquare,
  Receipt,
  ShieldCheck,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import type { ConfirmedBooking, GroupRequest, Store, StudentProfile } from '../types/database';
import { PAST_BOOKING_HISTORY } from '../data/seedData';
import { DbStatusBadge } from './DbStatusBadge';

interface BookingsScreenProps {
  bookings: ConfirmedBooking[];
  groupRequests: GroupRequest[];
  stores: Store[];
  profile: StudentProfile;
  dbConnected: boolean;
  loadingRequests: boolean;
  onUpdateBooking: (id: string, updates: Partial<ConfirmedBooking>) => void;
  onAcceptQuoteForRequest: (request: GroupRequest, store: Store) => Promise<void>;
  onSimulateQuotes: (requestId: string) => Promise<void>;
  onOpenChat: (store?: Store) => void;
}

function formatMeetupDatetime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  const days = ['일', '월', '화', '수', '목', '금', '토'];
  const month = d.getMonth() + 1;
  const date = d.getDate();
  const weekday = days[d.getDay()];
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return `${month}/${date}(${weekday}) ${hh}:${mm}`;
}

export function BookingsScreen({
  bookings,
  groupRequests,
  stores,
  profile,
  dbConnected,
  loadingRequests,
  onUpdateBooking,
  onAcceptQuoteForRequest,
  onSimulateQuotes,
  onOpenChat,
}: BookingsScreenProps) {
  const [activeTab, setActiveTab] = useState<'active' | 'completed' | 'cancelled'>('active');
  const [receiptBooking, setReceiptBooking] = useState<ConfirmedBooking | null>(null);
  const [compareRequest, setCompareRequest] = useState<GroupRequest | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const activeBookings = bookings.filter((b) => b.status === '진행 중');
  const activeRequests = groupRequests.filter((r) => r.status !== '취소·환불' && r.status !== '이용 완료');
  const cancelledRequests = groupRequests.filter((r) => r.status === '취소·환불');

  const activeTotalCount = activeBookings.length + activeRequests.length;
  const completedCount = PAST_BOOKING_HISTORY.length + 9;
  const cancelledCount = cancelledRequests.length;

  const matchingStoresForCompare = useMemo(() => {
    if (!compareRequest) return [];
    const matched = stores.filter((s) =>
      compareRequest.preferred_categories.length === 0
        ? true
        : compareRequest.preferred_categories.includes(s.category)
    );
    return (matched.length > 0 ? matched : stores).slice(0, 3);
  }, [compareRequest, stores]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2500);
  };

  const handleRemindUnpaid = (booking: ConfirmedBooking) => {
    const unpaid = Math.max(0, booking.total_count - booking.settled_count);
    if (unpaid === 0) {
      showToast('모든 모임원의 1/N 정산이 완료되었습니다!');
      return;
    }
    const perPerson = Math.round(booking.target_krw / booking.total_count);
    const nextSettled = Math.min(booking.total_count, booking.settled_count + 1);
    onUpdateBooking(booking.id, {
      settled_count: nextSettled,
      collected_krw: Math.min(booking.target_krw, booking.collected_krw + perPerson),
    });
    showToast(`미입금 ${unpaid}명에게 카카오페이 1/N 정산 알림을 발송했습니다.`);
  };

  return (
    <div className="pb-24 lg:pb-12 bg-[#F5F6FA] min-h-screen">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200/70">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-2">
          <h1 className="text-[17px] sm:text-[18px] font-extrabold text-[#132347] tracking-tight truncate">
            내 예약 및 정산 현황
          </h1>
          <div className="flex items-center gap-1.5 shrink-0">
            <DbStatusBadge connected={dbConnected} />
            <span className="px-3 py-1 rounded-full bg-[#EEF1FC] text-[#132347] text-xs font-bold whitespace-nowrap">
              약속학점 {profile.promise_grade}
            </span>
          </div>
        </div>

        {/* 3 Segmented Underline Tabs */}
        <div className="max-w-4xl mx-auto px-4 sm:px-6 grid grid-cols-3 border-t border-slate-100">
          <button
            type="button"
            onClick={() => setActiveTab('active')}
            className={`h-11 text-xs sm:text-[13px] font-bold border-b-2 transition-colors tabular-nums ${
              activeTab === 'active'
                ? 'border-[#132347] text-[#132347]'
                : 'border-transparent text-slate-400 hover:text-slate-600'
            }`}
          >
            진행 중 ({activeTotalCount})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('completed')}
            className={`h-11 text-xs sm:text-[13px] font-bold border-b-2 transition-colors tabular-nums ${
              activeTab === 'completed'
                ? 'border-[#132347] text-[#132347]'
                : 'border-transparent text-slate-400 hover:text-slate-600'
            }`}
          >
            이용 완료 ({completedCount})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('cancelled')}
            className={`h-11 text-xs sm:text-[13px] font-bold border-b-2 transition-colors tabular-nums ${
              activeTab === 'cancelled'
                ? 'border-[#132347] text-[#132347]'
                : 'border-transparent text-slate-400 hover:text-slate-600'
            }`}
          >
            취소·환불 ({cancelledCount})
          </button>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 pt-4 space-y-4">
        {activeTab === 'active' && (
          <>
            {/* Confirmed Store Bookings */}
            {activeBookings.map((booking) => {
              const unpaid = Math.max(0, booking.total_count - booking.settled_count);
              const pct = Math.min(
                100,
                Math.round((booking.settled_count / Math.max(1, booking.total_count)) * 100)
              );
              const matchedStore = stores.find((s) => s.id === booking.store_id);

              return (
                <article
                  key={booking.id}
                  className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-xs"
                >
                  <div className="relative h-44 bg-slate-100">
                    <img
                      src={booking.store_image}
                      alt={booking.store_name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-[#E6F7EF]/95 text-[#0F8A5F] text-[11px] font-bold shadow-xs">
                      예약 확정 · {booking.d_day_label}
                    </div>
                    <div className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-white/95 text-slate-900 text-[11px] font-bold shadow-xs tabular-nums">
                      예약금 {booking.deposit_krw.toLocaleString()}원 결제됨
                    </div>
                  </div>

                  <div className="p-4 space-y-3.5">
                    <div>
                      <div className="text-xs font-semibold text-slate-500">
                        {booking.meetup_name}
                      </div>
                      <h2 className="text-[17px] font-extrabold text-slate-900 mt-0.5">
                        {booking.store_name}
                      </h2>
                      <p className="text-xs text-slate-600 mt-1 tabular-nums">
                        {booking.date_label} · {booking.room_label} · 확정{' '}
                        {booking.confirmed_headcount}명
                      </p>
                    </div>

                    {/* 1/N Settlement Progress */}
                    <div className="rounded-xl bg-slate-50 border border-slate-100 p-3.5 space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-slate-900 tabular-nums">
                          1/N 회비 정산 {booking.settled_count} / {booking.total_count}명 완료
                        </span>
                        <button
                          type="button"
                          onClick={() => handleRemindUnpaid(booking)}
                          className="px-2.5 py-1 rounded-full bg-[#FF8A00] hover:bg-[#e67a00] text-white text-[11px] font-bold whitespace-nowrap transition-colors"
                        >
                          {unpaid > 0 ? `미입금 ${unpaid}명 알림` : '정산 완료'}
                        </button>
                      </div>

                      <div className="h-2 rounded-full bg-slate-200 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[#10A36C] transition-all duration-300"
                          style={{ width: `${pct}%` }}
                        />
                      </div>

                      <div className="flex items-center justify-between text-[11px] text-slate-500 font-medium tabular-nums">
                        <span>모인 금액 {booking.collected_krw.toLocaleString()}원</span>
                        <span>목표 {booking.target_krw.toLocaleString()}원</span>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        onClick={() => setReceiptBooking(booking)}
                        className="min-h-[42px] px-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-bold text-slate-800 flex items-center justify-center gap-1.5"
                      >
                        <Receipt className="w-3.5 h-3.5 text-[#132347]" />
                        <span>전자 영수증·예약증</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onOpenChat(matchedStore)}
                        className="min-h-[42px] px-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-bold text-slate-800 flex items-center justify-center gap-1.5"
                      >
                        <MessageSquare className="w-3.5 h-3.5 text-[#132347]" />
                        <span>사장님 1:1 채팅</span>
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}

            {/* Live Supabase Group Requests */}
            {loadingRequests ? (
              <div className="bg-white rounded-2xl border border-slate-200/80 p-5 animate-pulse space-y-3">
                <div className="h-5 bg-slate-200 rounded w-1/3" />
                <div className="h-4 bg-slate-100 rounded w-2/3" />
                <div className="h-10 bg-slate-100 rounded-xl" />
              </div>
            ) : (
              activeRequests.map((req) => {
                const isQuotesArrived = req.status === '견적 3건 도착';
                const isConfirmed = req.status === '예약 확정';
                return (
                  <article
                    key={req.id}
                    className="bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-5 space-y-3 shadow-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold ${
                          isConfirmed
                            ? 'bg-[#E6F7EF] text-[#0F8A5F]'
                            : isQuotesArrived
                              ? 'bg-[#FFF3E0] text-[#D97706]'
                              : 'bg-[#EEF1FC] text-[#132347]'
                        }`}
                      >
                        {req.status}
                      </span>
                      <span className="text-[11px] text-slate-400 font-medium">
                        {req.meetup_type} · {req.organizer_email}
                      </span>
                    </div>

                    <div>
                      <h3 className="text-[16px] font-extrabold text-slate-900">
                        {req.meetup_name}
                      </h3>
                      <p className="text-xs text-slate-600 mt-1 tabular-nums">
                        {formatMeetupDatetime(req.meetup_datetime)} · 예상 {req.headcount}명 · 1인당{' '}
                        {req.budget_per_person_krw.toLocaleString()}원 이하
                      </p>
                      <div className="mt-1.5 text-xs text-slate-500">
                        선호: {req.preferred_categories.join(' · ')}
                      </div>
                      {req.special_request && (
                        <p className="mt-2 rounded-xl bg-slate-50 px-3 py-2 text-xs text-slate-600">
                          요청사항: {req.special_request}
                        </p>
                      )}
                    </div>

                    {isQuotesArrived ? (
                      <button
                        type="button"
                        onClick={() => setCompareRequest(req)}
                        className="w-full min-h-[46px] rounded-xl bg-[#FF8A00] hover:bg-[#e67a00] text-[#111827] font-bold text-sm transition-colors"
                      >
                        도착한 견적서 3건 비교하기
                      </button>
                    ) : isConfirmed ? (
                      <button
                        type="button"
                        onClick={() => onOpenChat()}
                        className="w-full min-h-[44px] rounded-xl bg-[#132347] text-white font-semibold text-xs flex items-center justify-center gap-1.5"
                      >
                        <MessageSquare className="w-4 h-4" />
                        <span>사장님 1:1 채팅방 열기</span>
                      </button>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => setCompareRequest(req)}
                          className="min-h-[42px] rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                        >
                          매칭 가능 매장 미리보기
                        </button>
                        <button
                          type="button"
                          onClick={() => onSimulateQuotes(req.id)}
                          className="min-h-[42px] rounded-xl bg-[#EEF1FC] hover:bg-[#dfe5fb] text-xs font-bold text-[#132347] flex items-center justify-center gap-1.5"
                        >
                          <Sparkles className="w-3.5 h-3.5" />
                          <span>사장님 견적 3건 수신하기</span>
                        </button>
                      </div>
                    )}
                  </article>
                );
              })
            )}
          </>
        )}

        {activeTab === 'completed' && (
          <div className="space-y-3">
            {PAST_BOOKING_HISTORY.map((item) => (
              <div
                key={item.id}
                className="bg-white rounded-2xl border border-slate-200/80 p-4 space-y-1.5"
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-400 font-medium tabular-nums">{item.date}</span>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                      item.badgeTone === 'mint'
                        ? 'bg-[#E6F7EF] text-[#0F8A5F]'
                        : 'bg-[#EEF1FC] text-[#3B4A8B]'
                    }`}
                  >
                    {item.badge}
                  </span>
                </div>
                <div className="text-sm font-bold text-slate-900">{item.title}</div>
                <div className="text-xs text-slate-600 tabular-nums">{item.amount}</div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'cancelled' && (
          <div className="bg-white rounded-2xl border border-slate-200/80 p-8 text-center space-y-2">
            <Users className="w-8 h-8 text-slate-300 mx-auto" />
            <div className="text-sm font-bold text-slate-800">취소·환불 내역이 없습니다</div>
            <p className="text-xs text-slate-500">
              최근 12건 모두 노쇼 없이 정상 방문 완료되었습니다.
            </p>
          </div>
        )}

        {/* Bottom Guarantee Banner */}
        <div className="rounded-2xl bg-[#EEF1FC] px-4 py-3.5 flex items-center gap-3 text-xs text-[#132347] font-medium">
          <ShieldCheck className="w-5 h-5 text-[#132347] shrink-0" />
          <span>모임 24시간 전까지 인원 변경 및 예약금 100% 전액 환불이 보장됩니다.</span>
        </div>
      </main>

      {/* Electronic Receipt Modal */}
      {receiptBooking && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-white w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-slate-900">전자 영수증 · 단체 예약증</h3>
              <button
                type="button"
                onClick={() => setReceiptBooking(null)}
                className="w-9 h-9 rounded-full bg-slate-100 flex items-center justify-center text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="rounded-2xl bg-slate-50 border border-slate-200/80 p-4 space-y-2.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-slate-500">모임명</span>
                <span className="font-bold text-slate-900">{receiptBooking.meetup_name}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">예약 매장</span>
                <span className="font-bold text-slate-900">{receiptBooking.store_name}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">방문 일시</span>
                <span className="font-semibold text-slate-800 tabular-nums">
                  {receiptBooking.date_label}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">배정 좌석</span>
                <span className="font-semibold text-slate-800">{receiptBooking.room_label}</span>
              </div>
              <div className="border-t border-dashed border-slate-200 pt-2.5 flex items-center justify-between">
                <span className="text-slate-500">선결제 예약금 (당일 차감)</span>
                <span className="text-sm font-extrabold text-[#132347] tabular-nums">
                  {receiptBooking.deposit_krw.toLocaleString()}원
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setReceiptBooking(null)}
              className="w-full min-h-[44px] rounded-xl bg-[#132347] text-white text-sm font-semibold"
            >
              닫기
            </button>
          </div>
        </div>
      )}

      {/* Quote Comparison Modal */}
      {compareRequest && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-white w-full sm:max-w-lg rounded-t-3xl sm:rounded-3xl p-5 space-y-4 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-extrabold text-slate-900">도착한 견적서 비교</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  {compareRequest.meetup_name} · {compareRequest.headcount}명
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCompareRequest(null)}
                className="w-9 h-9 rounded-full bg-slate-100 flex items-center justify-center text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              {matchingStoresForCompare.map((store, idx) => (
                <div
                  key={store.id}
                  className="rounded-2xl border border-slate-200 p-4 space-y-2.5 bg-slate-50/50"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="inline-block px-2 py-0.5 rounded-md bg-[#EEF1FC] text-[#132347] text-[10px] font-bold mb-1">
                        제안 {idx + 1} · {store.category}
                      </span>
                      <div className="text-sm font-extrabold text-slate-900">{store.name}</div>
                      <div className="text-xs text-slate-500 mt-0.5">{store.room_type}</div>
                    </div>
                    <div className="text-right tabular-nums">
                      <div className="text-sm font-extrabold text-[#132347]">
                        1인 {store.price_per_person_krw.toLocaleString()}원
                      </div>
                      <div className="text-[11px] text-[#0F8A5F] font-semibold">
                        음료 3병 + 계란찜 서비스
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      const req = compareRequest;
                      setCompareRequest(null);
                      await onAcceptQuoteForRequest(req, store);
                      showToast(`${store.name} 견적으로 예약이 확정되었습니다!`);
                    }}
                    className="w-full min-h-[40px] rounded-xl bg-[#FF8A00] hover:bg-[#e67a00] text-[#111827] text-xs font-bold flex items-center justify-center gap-1.5"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>이 조건으로 예약 확정하기</span>
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div className="fixed bottom-20 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-full bg-[#132347] text-white text-xs font-semibold shadow-lg flex items-center gap-1.5 whitespace-nowrap">
          <BellRing className="w-3.5 h-3.5 text-[#FF9E2C]" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}
