import { useState } from 'react';
import { Award, BadgeCheck, CheckCircle2, Settings, Star, Store as StoreIcon, X } from 'lucide-react';
import type { StudentProfile } from '../types/database';
import { PAST_BOOKING_HISTORY, STUDENT_REVIEWS } from '../data/seedData';
import { DbStatusBadge } from './DbStatusBadge';

interface ProfileScreenProps {
  profile: StudentProfile;
  dbConnected: boolean;
  onUpdateProfile: (updates: Partial<StudentProfile>) => void;
  onReopenOnboarding: () => void;
}

export function ProfileScreen({
  profile,
  dbConnected,
  onUpdateProfile,
  onReopenOnboarding,
}: ProfileScreenProps) {
  const [activeTab, setActiveTab] = useState<'history' | 'reviews'>('history');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [editName, setEditName] = useState(profile.name);
  const [editDept, setEditDept] = useState(profile.department);

  const circumference = 2 * Math.PI * 30;
  const strokeDashoffset = circumference * (1 - profile.no_show_zero_rate / 100);

  return (
    <div className="pb-24 lg:pb-12 bg-[#F5F6FA] min-h-screen">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200/70">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-2">
          <h1 className="text-[18px] font-extrabold text-[#132347] tracking-tight">
            마이 프로필 &amp; 신뢰도
          </h1>
          <div className="flex items-center gap-2 shrink-0">
            <DbStatusBadge connected={dbConnected} />
            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              aria-label="프로필 설정"
              className="w-10 h-10 rounded-full border border-slate-200 bg-white flex items-center justify-center text-slate-700 hover:bg-slate-50"
            >
              <Settings className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 pt-4 space-y-4">
        {/* Navy Profile Card */}
        <section className="rounded-2xl bg-gradient-to-br from-[#16284F] to-[#111E3C] text-white p-5 space-y-3.5 shadow-md shadow-[#132347]/15">
          <div className="flex items-center gap-4">
            <img
              src={profile.avatar_url}
              alt={profile.name}
              referrerPolicy="no-referrer"
              className="w-16 h-16 rounded-full object-cover border-2 border-white/80 shrink-0"
            />
            <div>
              <h2 className="text-xl font-extrabold tracking-tight">{profile.name}</h2>
              <p className="text-xs text-slate-300 mt-0.5">{profile.department}</p>
            </div>
          </div>

          <div className="space-y-2">
            <div className="w-full px-3.5 py-2 rounded-xl bg-[#E6F7EF] text-[#0E6D4B] text-xs font-bold flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#10A36C] shrink-0" />
              <span>{profile.department} (웹메일·성인 인증 완료)</span>
            </div>
            <div className="w-full px-3.5 py-2 rounded-xl bg-[#FF8A00] text-[#111827] text-xs font-bold flex items-center gap-2">
              <Award className="w-4 h-4 shrink-0" />
              <span>{profile.role_badge}</span>
            </div>
          </div>
        </section>

        {/* Trust Dashboard */}
        <section className="bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-5 space-y-3.5">
          <h2 className="text-[15px] font-bold text-slate-900">예약 신뢰도 대시보드</h2>

          <div className="grid grid-cols-2 gap-3">
            {/* Circular Ring Card */}
            <div className="rounded-2xl bg-slate-50 border border-slate-100 p-4 flex flex-col items-center text-center">
              <div className="relative w-20 h-20 flex items-center justify-center">
                <svg className="w-20 h-20 -rotate-90" viewBox="0 0 72 72">
                  <circle
                    cx="36"
                    cy="36"
                    r="30"
                    fill="none"
                    stroke="#E2E8F0"
                    strokeWidth="6"
                  />
                  <circle
                    cx="36"
                    cy="36"
                    r="30"
                    fill="none"
                    stroke="#10A36C"
                    strokeWidth="6"
                    strokeDasharray={circumference}
                    strokeDashoffset={strokeDashoffset}
                    strokeLinecap="round"
                  />
                </svg>
                <span className="absolute text-base font-extrabold text-slate-900 tabular-nums">
                  {profile.no_show_zero_rate}%
                </span>
              </div>
              <div className="text-xs font-bold text-slate-900 mt-2">노쇼 제로 지수</div>
              <div className="text-[11px] text-slate-500 mt-0.5 tabular-nums">
                최근 {profile.recent_bookings_count}건 노쇼 0건
              </div>
            </div>

            {/* Grade Card */}
            <div className="rounded-2xl bg-slate-50 border border-slate-100 p-4 flex flex-col items-center justify-center text-center">
              <Award className="w-8 h-8 text-[#132347] mb-2" />
              <div className="text-lg font-extrabold text-[#132347]">
                약속학점 {profile.promise_grade}
              </div>
              <div className="text-xs text-slate-500 mt-1 tabular-nums">
                {profile.promise_score.toFixed(1)} / 4.5
              </div>
            </div>
          </div>

          <div className="rounded-xl bg-[#FFF4E8] px-3.5 py-2.5 flex items-start gap-2.5 text-xs text-[#9A4D00] font-semibold leading-relaxed">
            <BadgeCheck className="w-4 h-4 text-[#FF8A00] shrink-0 mt-0.5" />
            <span>
              약속학점 A+ 등급 달성! 후문 32개 제휴 매장 예약금 50% 감면 및 우선 룸 배정 대상
            </span>
          </div>
        </section>

        {/* Booking History & Reviews Tabs */}
        <section className="bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-5 space-y-3.5">
          <div className="grid grid-cols-2 p-1 rounded-xl bg-slate-100">
            <button
              type="button"
              onClick={() => setActiveTab('history')}
              className={`min-h-[38px] rounded-lg text-xs font-bold transition-all tabular-nums ${
                activeTab === 'history'
                  ? 'bg-white text-[#132347] shadow-xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              단체 예약 이력 (12)
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('reviews')}
              className={`min-h-[38px] rounded-lg text-xs font-bold transition-all tabular-nums ${
                activeTab === 'reviews'
                  ? 'bg-white text-[#132347] shadow-xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              방문 리뷰 (8)
            </button>
          </div>

          {activeTab === 'history' ? (
            <div className="space-y-2.5">
              {PAST_BOOKING_HISTORY.map((item) => (
                <div
                  key={item.id}
                  className="rounded-xl border border-slate-200/80 p-3.5 space-y-1.5"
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
                  <div className="text-sm font-extrabold text-slate-900">{item.title}</div>
                  <div className="text-xs text-slate-600 tabular-nums">{item.amount}</div>
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-3">
              {STUDENT_REVIEWS.map((rev) => (
                <div
                  key={rev.id}
                  className="rounded-xl border border-slate-200/80 p-3.5 space-y-2"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-900">{rev.storeName}</span>
                    <span className="inline-flex items-center gap-1 font-bold text-slate-900 tabular-nums">
                      <Star className="w-3.5 h-3.5 text-[#FF8A00] fill-[#FF8A00]" />
                      {rev.rating.toFixed(1)}
                    </span>
                  </div>
                  <p className="text-xs text-slate-700 leading-relaxed">{rev.content}</p>
                  <div className="rounded-lg bg-[#EEF1FC] px-3 py-2 flex items-center gap-2 text-[11px] font-semibold text-[#132347]">
                    <StoreIcon className="w-3.5 h-3.5 shrink-0" />
                    <span>{rev.ownerReply}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Recent Visit Review Spotlight */}
        <section className="bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-5 space-y-2.5">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900">최근 방문 리뷰</h3>
            <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-900 tabular-nums">
              <Star className="w-3.5 h-3.5 text-[#FF8A00] fill-[#FF8A00]" />
              5.0
            </span>
          </div>
          <p className="text-xs text-slate-700 leading-relaxed">
            {STUDENT_REVIEWS[0].content}
          </p>
          <div className="rounded-xl bg-[#EEF1FC] px-3.5 py-2.5 flex items-center gap-2 text-xs font-semibold text-[#132347]">
            <StoreIcon className="w-4 h-4 shrink-0" />
            <span>{STUDENT_REVIEWS[0].ownerReply}</span>
          </div>
        </section>
      </main>

      {/* Settings Modal */}
      {settingsOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-white w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-slate-900">재학생 프로필 설정</h3>
              <button
                type="button"
                onClick={() => setSettingsOpen(false)}
                className="w-9 h-9 rounded-full bg-slate-100 flex items-center justify-center text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">이름</label>
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  소속 학과·학번
                </label>
                <input
                  type="text"
                  value={editDept}
                  onChange={(e) => setEditDept(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>
            </div>

            <div className="space-y-2">
              <button
                type="button"
                onClick={() => {
                  onUpdateProfile({
                    name: editName.trim() || profile.name,
                    department: editDept.trim() || profile.department,
                  });
                  setSettingsOpen(false);
                }}
                className="w-full min-h-[44px] rounded-xl bg-[#132347] text-white text-sm font-bold"
              >
                변경사항 저장
              </button>
              <button
                type="button"
                onClick={() => {
                  setSettingsOpen(false);
                  onReopenOnboarding();
                }}
                className="w-full min-h-[44px] rounded-xl border border-slate-200 text-slate-700 text-xs font-semibold hover:bg-slate-50"
              >
                재학생·성인 인증 다시 진행하기
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
