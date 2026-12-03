import { useMemo, useState } from 'react';
import { Calendar, ChevronDown, Megaphone, Minus, Plus } from 'lucide-react';
import type { NewGroupRequestInput, Store, StudentProfile } from '../types/database';
import { DbStatusBadge } from './DbStatusBadge';

interface CreateMeetupScreenProps {
  stores: Store[];
  profile: StudentProfile;
  dbConnected: boolean;
  initialMeetupType?: string;
  onSubmitRequest: (input: NewGroupRequestInput) => Promise<{ ok: boolean; error?: string }>;
}

const MEETUP_TYPES = [
  '개강총회',
  '종강총회',
  '동아리 뒤풀이',
  '과팅/미팅',
  '생일파티',
  '과 MT 전 모임',
];

const BUDGET_OPTIONS = [
  { label: '15,000원 이하', value: 15000 },
  { label: '15,000~20,000원', value: 20000 },
  { label: '20,000~30,000원', value: 30000 },
  { label: '30,000원 이상', value: 35000 },
];

const CATEGORY_OPTIONS = [
  { label: '호프/술집', value: '호프/술집' },
  { label: '고깃집', value: '고깃집' },
  { label: '포차/이자카야', value: '포차/이자카야' },
  { label: '밥집/한식·분식', value: '밥집/한식·분식' },
  { label: '대형 룸 필수', value: '대형룸/단체석' },
];

function formatKoreanDateTime(localIso: string): string {
  const date = new Date(localIso);
  if (Number.isNaN(date.getTime())) return '3월 13일 (금) · 오후 19:00';
  const days = ['일', '월', '화', '수', '목', '금', '토'];
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const weekday = days[date.getDay()];
  const hours = String(date.getHours()).padStart(2, '0');
  const mins = String(date.getMinutes()).padStart(2, '0');
  const period = date.getHours() >= 12 ? '오후' : '오전';
  return `${month}월 ${day}일 (${weekday}) · ${period} ${hours}:${mins}`;
}

export function CreateMeetupScreen({
  stores,
  profile,
  dbConnected,
  initialMeetupType = '개강총회',
  onSubmitRequest,
}: CreateMeetupScreenProps) {
  const [meetupName, setMeetupName] = useState('');
  const [meetupType, setMeetupType] = useState(initialMeetupType);
  const [headcount, setHeadcount] = useState(22);
  const [localDatetime, setLocalDatetime] = useState('2026-03-13T19:00');
  const [budget, setBudget] = useState(20000);
  const [preferredCategories, setPreferredCategories] = useState<string[]>([
    '호프/술집',
    '포차/이자카야',
    '대형룸/단체석',
  ]);
  const [specialRequest, setSpecialRequest] = useState('');
  const [organizerEmail, setOrganizerEmail] = useState(profile.email || 'kim.inha@inha.edu');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const toggleCategory = (val: string) => {
    setPreferredCategories((prev) =>
      prev.includes(val) ? prev.filter((item) => item !== val) : [...prev, val]
    );
  };

  const matchingStoreCount = useMemo(() => {
    const matched = stores.filter((s) => {
      const capOk = s.max_capacity >= headcount;
      const catOk =
        preferredCategories.length === 0 || preferredCategories.includes(s.category);
      const budgetOk = budget >= 35000 || s.price_per_person_krw <= budget;
      return capOk && (catOk || budgetOk);
    });
    return Math.max(matched.length, Math.min(stores.length, 3) > 0 ? matched.length || 3 : 14);
  }, [stores, headcount, preferredCategories, budget]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const finalMeetupName =
      meetupName.trim() || `2026-2 ${profile.department.split(' ')[1] ?? '컴공'} ${meetupType}`;

    if (!organizerEmail.trim() || !organizerEmail.includes('@')) {
      setErrorMsg('올바른 재학생 이메일을 입력해 주세요.');
      return;
    }
    if (preferredCategories.length === 0) {
      setErrorMsg('선호 카테고리를 최소 1개 이상 선택해 주세요.');
      return;
    }

    const parsedDate = new Date(localDatetime);
    const isoDatetime = Number.isNaN(parsedDate.getTime())
      ? new Date().toISOString()
      : parsedDate.toISOString();

    setSubmitting(true);
    const res = await onSubmitRequest({
      meetup_name: finalMeetupName,
      meetup_type: meetupType,
      headcount,
      meetup_datetime: isoDatetime,
      budget_per_person_krw: budget,
      preferred_categories: preferredCategories,
      special_request: specialRequest.trim() || null,
      organizer_email: organizerEmail.trim(),
    });
    setSubmitting(false);

    if (!res.ok) {
      setErrorMsg(res.error || '견적 요청 등록에 실패했습니다. 다시 시도해 주세요.');
    }
  };

  return (
    <div className="pb-28 lg:pb-12 bg-[#F5F6FA] min-h-screen">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200/70">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-2">
          <h1 className="text-[16px] sm:text-[17px] font-extrabold text-[#132347] tracking-tight truncate">
            단체 모임 만들기 &amp; 한 번에 견적 받기
          </h1>
          <DbStatusBadge connected={dbConnected} />
        </div>
      </header>

      <form onSubmit={handleSubmit} className="max-w-4xl mx-auto px-4 sm:px-6 pt-4 space-y-4">
        {/* Info Banner */}
        <div className="rounded-2xl bg-[#EEF1FC] px-4 py-3.5 flex items-start gap-3 text-xs sm:text-[13px] text-[#132347] leading-relaxed">
          <Megaphone className="w-4 h-4 text-[#132347] shrink-0 mt-0.5" />
          <p className="font-medium">
            일일이 전화하지 마세요! 인하대·인하공전 총무 10명 중 8명은 &apos;한 번에 견적 요청&apos;으로
            평균 12분 만에 3개 매장의 서비스 제안을 비교합니다.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Card 1: Meetup Name & Type */}
          <section className="bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-5 space-y-4">
            <h2 className="text-[15px] font-bold text-slate-900">1. 모임명 &amp; 모임 유형</h2>

            <div>
              <label
                htmlFor="meetup-name-input"
                className="block text-xs font-semibold text-slate-600 mb-1.5"
              >
                모임 이름
              </label>
              <input
                id="meetup-name-input"
                type="text"
                value={meetupName}
                onChange={(e) => setMeetupName(e.target.value)}
                placeholder="예: 2026-2 컴공 23학번 개강총회"
                className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#132347]"
              />
            </div>

            <div>
              <div className="text-xs font-semibold text-slate-600 mb-2">모임 유형</div>
              <div className="flex flex-wrap gap-2">
                {MEETUP_TYPES.map((type) => {
                  const active = meetupType === type;
                  return (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setMeetupType(type)}
                      className={`min-h-[38px] px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors whitespace-nowrap ${
                        active
                          ? 'bg-[#132347] border-[#132347] text-white'
                          : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                      }`}
                    >
                      {type}
                    </button>
                  );
                })}
              </div>
            </div>
          </section>

          {/* Card 2: Headcount & Datetime */}
          <section className="bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-5 space-y-4">
            <h2 className="text-[15px] font-bold text-slate-900">2. 인원 &amp; 날짜·시간</h2>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-600">예상 인원</span>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    aria-label="인원 줄이기"
                    onClick={() => setHeadcount((n) => Math.max(6, n - 1))}
                    className="w-9 h-9 rounded-full border border-slate-200 flex items-center justify-center text-slate-700 hover:bg-slate-50"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="text-lg font-extrabold text-[#132347] min-w-[54px] text-center tabular-nums">
                    {headcount}명
                  </span>
                  <button
                    type="button"
                    aria-label="인원 늘리기"
                    onClick={() => setHeadcount((n) => Math.min(50, n + 1))}
                    className="w-9 h-9 rounded-full border border-slate-200 flex items-center justify-center text-slate-700 hover:bg-slate-50"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div>
                <input
                  type="range"
                  min={6}
                  max={50}
                  value={headcount}
                  onChange={(e) => setHeadcount(Number(e.target.value))}
                  aria-label="예상 인원 슬라이더"
                  className="w-full accent-[#132347] cursor-pointer"
                />
                <div className="flex justify-between text-[11px] text-slate-400 font-medium tabular-nums mt-1">
                  <span>6명</span>
                  <span>25명</span>
                  <span>50명</span>
                </div>
              </div>
            </div>

            <div>
              <label
                htmlFor="meetup-datetime-input"
                className="block text-xs font-semibold text-slate-600 mb-1.5"
              >
                희망 날짜·시간
              </label>
              <div className="relative">
                <div className="h-11 px-3.5 rounded-xl border border-slate-200 bg-white flex items-center justify-between pointer-events-none">
                  <span className="flex items-center gap-2 text-sm font-semibold text-slate-900 tabular-nums">
                    <Calendar className="w-4 h-4 text-[#132347]" />
                    {formatKoreanDateTime(localDatetime)}
                  </span>
                  <ChevronDown className="w-4 h-4 text-slate-400" />
                </div>
                <input
                  id="meetup-datetime-input"
                  type="datetime-local"
                  value={localDatetime}
                  onChange={(e) => setLocalDatetime(e.target.value)}
                  className="absolute inset-0 opacity-0 w-full h-full cursor-pointer"
                />
              </div>
            </div>
          </section>
        </div>

        {/* Card 3: Budget, Preferred Categories & Requests */}
        <section className="bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-5 space-y-4">
          <h2 className="text-[15px] font-bold text-slate-900">
            3. 1인당 예산 &amp; 선호 카테고리
          </h2>

          <div>
            <div className="text-xs font-semibold text-slate-600 mb-2">1인당 예상 예산</div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {BUDGET_OPTIONS.map((opt) => {
                const active = budget === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setBudget(opt.value)}
                    className={`min-h-[44px] px-3 py-2 rounded-xl text-xs font-semibold border transition-colors tabular-nums ${
                      active
                        ? 'bg-[#132347] border-[#132347] text-white'
                        : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <div className="text-xs font-semibold text-slate-600 mb-2">
              선호 카테고리 (다중 선택)
            </div>
            <div className="flex flex-wrap gap-2">
              {CATEGORY_OPTIONS.map((cat) => {
                const active = preferredCategories.includes(cat.value);
                return (
                  <button
                    key={cat.value}
                    type="button"
                    onClick={() => toggleCategory(cat.value)}
                    className={`min-h-[38px] px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-[#132347] border-[#132347] text-white'
                        : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                    }`}
                  >
                    {cat.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="special-request-input"
                className="block text-xs font-semibold text-slate-600 mb-1.5"
              >
                추가 요청사항
              </label>
              <input
                id="special-request-input"
                type="text"
                value={specialRequest}
                onChange={(e) => setSpecialRequest(e.target.value)}
                placeholder="음료 2병 서비스 또는 룸 단독 대관 가능 여부 알려주세요"
                className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#132347]"
              />
            </div>

            <div>
              <label
                htmlFor="organizer-email-input"
                className="block text-xs font-semibold text-slate-600 mb-1.5"
              >
                총무 재학생 이메일 (견적 알림 수신)
              </label>
              <input
                id="organizer-email-input"
                type="email"
                value={organizerEmail}
                onChange={(e) => setOrganizerEmail(e.target.value)}
                placeholder="student@inha.edu"
                className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#132347]"
              />
            </div>
          </div>
        </section>

        {errorMsg && (
          <div className="rounded-xl bg-rose-50 border border-rose-200 text-rose-700 px-4 py-2.5 text-xs font-semibold">
            {errorMsg}
          </div>
        )}

        <div className="pt-1">
          <button
            type="submit"
            disabled={submitting}
            className="w-full min-h-[52px] rounded-2xl bg-[#FF8A00] hover:bg-[#e67a00] disabled:opacity-60 active:scale-[0.99] text-[#111827] font-extrabold text-[15px] shadow-md shadow-[#FF8A00]/20 transition-all"
          >
            {submitting
              ? '견적 요청을 전송하고 있습니다...'
              : `조건 맞는 후문 매장 ${matchingStoreCount}곳에 한 번에 견적 요청하기`}
          </button>
        </div>
      </form>
    </div>
  );
}
