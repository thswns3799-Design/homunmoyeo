import { useState } from 'react';
import { ArrowLeft, CheckCircle2, Copy, Plus, Send, Users } from 'lucide-react';
import type { ChatMessage, Store } from '../types/database';
import { DbStatusBadge } from './DbStatusBadge';

interface ChatScreenProps {
  store?: Store;
  dbConnected: boolean;
  messages: ChatMessage[];
  onBack: () => void;
  onSendMessage: (text: string) => void;
  onConfirmQuote: (msgId: string) => void;
}

const INITIAL_MEMBERS = [
  { name: '김인하 (총무)', status: '참석 확정 · 입금 완료', confirmed: true, paid: true },
  { name: '박수현', status: '참석 확정 · 입금 완료', confirmed: true, paid: true },
  { name: '이도윤', status: '참석 확정 · 입금 완료', confirmed: true, paid: true },
  { name: '정서연', status: '참석 확정 · 입금 대기', confirmed: true, paid: false },
  { name: '최민준', status: '미응답 (리마인드 대상)', confirmed: false, paid: false },
  { name: '한지우', status: '미응답 (리마인드 대상)', confirmed: false, paid: false },
];

export function ChatScreen({
  store,
  dbConnected,
  messages,
  onBack,
  onSendMessage,
  onConfirmQuote,
}: ChatScreenProps) {
  const [activeTab, setActiveTab] = useState<'chat' | 'scheduler'>('chat');
  const [inputText, setInputText] = useState('');
  const [confirmedCount, setConfirmedCount] = useState(16);
  const [members, setMembers] = useState(INITIAL_MEMBERS);
  const [toast, setToast] = useState<string | null>(null);

  const storeName = store?.name ?? '비룡포차 인하대후문점';
  const roomSubtitle = store
    ? `3/13(금) 19:00 · ${store.room_type}`
    : '3/13(금) 19:00 · 16인 프라이빗 룸';
  const totalAmount = 288000;
  const perPerson = Math.round(totalAmount / Math.max(1, confirmedCount));
  const unresponded = Math.max(0, 18 - confirmedCount);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2200);
  };

  const handleCopyLink = async () => {
    try {
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(
          `https://humunmoye.inha.ac.kr/split/2026-cs23?per=${perPerson}`
        );
      }
    } catch {
      // Ignore clipboard permission errors
    }
    showToast('예약금 포함 1/N 정산 링크가 복사되었습니다.');
  };

  const handleRemind = () => {
    if (unresponded === 0) {
      showToast('18명 전원 참석이 확정되었습니다!');
      return;
    }
    setConfirmedCount((c) => Math.min(18, c + 1));
    showToast(`미응답 ${unresponded}명에게 참석 확정 리마인드를 보냈습니다.`);
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;
    onSendMessage(inputText.trim());
    setInputText('');
  };

  const isQuoteConfirmed = messages.some((m) => m.quote_detail?.confirmed);

  return (
    <div className="flex flex-col min-h-screen bg-[#F5F6FA] pb-20 lg:pb-6">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200/70">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={onBack}
              aria-label="뒤로 가기"
              className="w-10 h-10 -ml-2 rounded-full flex items-center justify-center text-slate-700 hover:bg-slate-100 shrink-0"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <div className="text-[15px] font-extrabold text-slate-900 truncate">{storeName}</div>
              <div className="text-[11px] text-slate-500 truncate">{roomSubtitle}</div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <DbStatusBadge connected={dbConnected} />
            <span
              className={`px-2.5 py-1 rounded-full text-[11px] font-bold shrink-0 ${
                isQuoteConfirmed
                  ? 'bg-[#E6F7EF] text-[#0F8A5F]'
                  : 'bg-[#FFF3E0] text-[#D97706]'
              }`}
            >
              {isQuoteConfirmed ? '예약 확정' : '조율 중'}
            </span>
          </div>
        </div>

        {/* Segmented Sub-Tabs */}
        <div className="max-w-4xl mx-auto px-4 sm:px-6 pb-2.5 pt-1">
          <div className="grid grid-cols-2 p-1 rounded-xl bg-slate-100">
            <button
              type="button"
              onClick={() => setActiveTab('chat')}
              className={`min-h-[38px] rounded-lg text-xs font-bold transition-all ${
                activeTab === 'chat'
                  ? 'bg-white text-[#132347] shadow-xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              사장님 1:1 조율 채팅
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('scheduler')}
              className={`min-h-[38px] rounded-lg text-xs font-bold transition-all ${
                activeTab === 'scheduler'
                  ? 'bg-white text-[#132347] shadow-xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              모임원 참석·정산 스케줄러
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 pt-4 space-y-4">
        {/* Scheduler Summary Card */}
        <section className="bg-white rounded-2xl border border-slate-200/80 p-4 space-y-3 shadow-xs">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-extrabold text-slate-900">모임원 참석 확정 스케줄러</h2>
            <span className="text-xs font-bold text-[#132347]">컴공 23학번 개총</span>
          </div>

          <div className="rounded-xl bg-slate-50 px-3 py-2.5 flex items-center justify-between text-xs">
            <span className="font-bold text-slate-800 tabular-nums">
              3/13(금) 19:00 — {confirmedCount}표
            </span>
            <span className="px-2 py-0.5 rounded-full bg-[#EEF1FC] text-[#132347] text-[10px] font-bold">
              최다 득표 확정
            </span>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-slate-800 tabular-nums">
                현재 {confirmedCount} / 18명 참석 확정 완료
              </span>
              <button
                type="button"
                onClick={handleRemind}
                className="px-2.5 py-1 rounded-full bg-[#FF8A00] hover:bg-[#e67a00] text-white text-[11px] font-bold whitespace-nowrap transition-colors"
              >
                {unresponded > 0 ? `미응답 ${unresponded}명 리마인드` : '전원 확정됨'}
              </button>
            </div>
            <div className="h-2 rounded-full bg-slate-200 overflow-hidden">
              <div
                className="h-full rounded-full bg-[#10A36C] transition-all duration-300"
                style={{ width: `${Math.round((confirmedCount / 18) * 100)}%` }}
              />
            </div>
          </div>

          <div className="rounded-xl bg-[#EEF1FC] p-3 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="text-xs font-extrabold text-[#132347] tabular-nums">
                예상 총액 {totalAmount.toLocaleString()}원 ÷ 확정 {confirmedCount}명 = 1인당{' '}
                {perPerson.toLocaleString()}원
              </div>
              <div className="text-[11px] text-slate-600 mt-0.5">
                예약금 포함 자동 1/N 정산 링크 생성 완료
              </div>
            </div>
            <button
              type="button"
              onClick={handleCopyLink}
              className="min-h-[34px] px-3 py-1.5 rounded-full bg-white border border-slate-200 text-[11px] font-bold text-[#132347] flex items-center gap-1 shrink-0 hover:bg-slate-50"
            >
              <Copy className="w-3 h-3" />
              <span>링크 복사</span>
            </button>
          </div>
        </section>

        {activeTab === 'chat' ? (
          <section className="space-y-3 pb-16">
            {messages.map((msg) => {
              if (msg.sender === 'owner') {
                return (
                  <div key={msg.id} className="space-y-1 max-w-[88%] sm:max-w-[75%]">
                    <div className="text-[11px] text-slate-500 font-medium px-1">
                      {msg.sender_name} · {msg.time_label}
                    </div>
                    <div className="bg-white rounded-2xl rounded-tl-md border border-slate-200/80 px-4 py-3 text-[13px] leading-relaxed text-slate-800 shadow-xs">
                      {msg.content}
                    </div>
                  </div>
                );
              }

              if (msg.sender === 'quote' && msg.quote_detail) {
                return (
                  <div
                    key={msg.id}
                    className="bg-white rounded-2xl border-2 border-[#132347] p-4 space-y-3 shadow-xs"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-extrabold text-[#132347] flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4 text-[#132347]" />
                        {msg.sender_name}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-[#E6F7EF] text-[#0F8A5F] text-[11px] font-bold">
                        {msg.quote_detail.service_badge}
                      </span>
                    </div>
                    <p className="text-xs font-semibold text-slate-700">
                      {msg.quote_detail.summary}
                    </p>
                    <button
                      type="button"
                      disabled={msg.quote_detail.confirmed}
                      onClick={() => {
                        onConfirmQuote(msg.id);
                        showToast('견적 조건으로 예약이 확정되었습니다!');
                      }}
                      className={`w-full min-h-[44px] rounded-xl font-bold text-sm transition-colors ${
                        msg.quote_detail.confirmed
                          ? 'bg-[#E6F7EF] text-[#0F8A5F]'
                          : 'bg-[#FF8A00] hover:bg-[#e67a00] text-[#111827]'
                      }`}
                    >
                      {msg.quote_detail.confirmed ? '예약 확정 완료됨' : '이 조건으로 예약 확정하기'}
                    </button>
                  </div>
                );
              }

              return (
                <div key={msg.id} className="flex flex-col items-end space-y-1">
                  <div className="text-[11px] text-slate-500 font-medium px-1">
                    {msg.sender_name} · {msg.time_label}
                  </div>
                  <div className="max-w-[85%] sm:max-w-[75%] bg-[#132347] text-white rounded-2xl rounded-tr-md px-4 py-3 text-[13px] leading-relaxed shadow-xs">
                    {msg.content}
                  </div>
                </div>
              );
            })}
          </section>
        ) : (
          <section className="bg-white rounded-2xl border border-slate-200/80 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                <Users className="w-4 h-4 text-[#132347]" />
                <span>참석자 및 1/N 정산 현황</span>
              </h3>
              <span className="text-xs text-slate-500 tabular-nums">1인당 {perPerson.toLocaleString()}원</span>
            </div>

            <div className="divide-y divide-slate-100">
              {members.map((m, idx) => (
                <div key={m.name} className="py-3 flex items-center justify-between gap-3">
                  <div>
                    <div className="text-sm font-bold text-slate-900">{m.name}</div>
                    <div className="text-xs text-slate-500 mt-0.5">{m.status}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setMembers((prev) =>
                        prev.map((item, i) =>
                          i === idx
                            ? {
                                ...item,
                                confirmed: true,
                                paid: !item.paid,
                                status: !item.paid
                                  ? '참석 확정 · 입금 완료'
                                  : '참석 확정 · 입금 대기',
                              }
                            : item
                        )
                      );
                    }}
                    className={`min-h-[34px] px-3 py-1 rounded-full text-[11px] font-bold transition-colors ${
                      m.paid
                        ? 'bg-[#E6F7EF] text-[#0F8A5F]'
                        : m.confirmed
                          ? 'bg-[#FFF3E0] text-[#D97706]'
                          : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {m.paid ? '입금 완료' : m.confirmed ? '입금 확인하기' : '참석 체크'}
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}
      </main>

      {/* Chat Composer */}
      {activeTab === 'chat' && (
        <div className="fixed bottom-[64px] lg:bottom-0 left-0 lg:left-68 right-0 z-30 bg-white border-t border-slate-200 px-3 sm:px-6 py-2.5">
          <form onSubmit={handleSend} className="max-w-4xl mx-auto flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                setInputText('인원 2명 추가 가능할까요? 학생증 지참 방문 예정입니다!')
              }
              aria-label="빠른 질문 입력"
              className="w-10 h-10 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-700 shrink-0"
            >
              <Plus className="w-5 h-5" />
            </button>
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="사장님께 메시지 보내기..."
              className="flex-1 h-10 px-4 rounded-full bg-slate-100 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#132347]/20"
            />
            <button
              type="submit"
              aria-label="전송"
              className="w-10 h-10 rounded-full bg-[#132347] hover:bg-[#1d3468] text-white flex items-center justify-center shrink-0 transition-colors"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}

      {toast && (
        <div className="fixed bottom-32 lg:bottom-20 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-full bg-[#132347] text-white text-xs font-semibold shadow-lg whitespace-nowrap">
          {toast}
        </div>
      )}
    </div>
  );
}
