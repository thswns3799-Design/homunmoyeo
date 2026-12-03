import { useState } from 'react';
import {
  Building2,
  Check,
  GraduationCap,
  Landmark,
  Lock,
  ShieldCheck,
  Upload,
  UserCheck,
} from 'lucide-react';
import type { StudentProfile } from '../types/database';
import { DbStatusBadge } from './DbStatusBadge';

interface OnboardingScreenProps {
  profile: StudentProfile;
  dbConnected: boolean;
  onComplete: (updates: Partial<StudentProfile>) => void;
}

export function OnboardingScreen({ profile, dbConnected, onComplete }: OnboardingScreenProps) {
  const [campus, setCampus] = useState<'인하대학교' | '인하공업전문대학'>(profile.campus);
  const [authMethod, setAuthMethod] = useState<'webmail' | 'ocr'>('webmail');
  const [email, setEmail] = useState(
    profile.email || (campus === '인하대학교' ? 'student@inha.edu' : 'student@itc.ac.kr')
  );
  const [codeSent, setCodeSent] = useState(false);
  const [authCode, setAuthCode] = useState('');
  const [ocrFileName, setOcrFileName] = useState<string | null>(null);
  const [adultVerified, setAdultVerified] = useState(true);
  const [feedback, setFeedback] = useState<string | null>(null);

  const handleCampusChange = (nextCampus: '인하대학교' | '인하공업전문대학') => {
    setCampus(nextCampus);
    if (nextCampus === '인하대학교' && email.endsWith('@itc.ac.kr')) {
      setEmail('student@inha.edu');
    } else if (nextCampus === '인하공업전문대학' && email.endsWith('@inha.edu')) {
      setEmail('student@itc.ac.kr');
    }
  };

  const handleSendCode = () => {
    if (!email.includes('@')) {
      setFeedback('올바른 학교 웹메일 주소를 입력해 주세요.');
      return;
    }
    setCodeSent(true);
    setAuthCode('230914');
    setFeedback(`${email}로 인증번호가 발송되었습니다. (체험 코드 230914 자동 입력)`);
  };

  const handleUploadId = () => {
    setAuthMethod('ocr');
    setOcrFileName(`${campus}_모바일학생증_인증완료.png`);
    setFeedback('모바일 학생증 OCR 확인이 완료되었습니다.');
  };

  const handleAdultVerify = () => {
    setAdultVerified(true);
    setFeedback('만 19세 이상 PASS 성인 본인인증이 확인되었습니다.');
  };

  const stepProgress = adultVerified ? (codeSent || ocrFileName ? '3/3 단계' : '2/3 단계') : '1/3 단계';

  const handleSubmit = () => {
    if (!adultVerified) {
      setFeedback('주류법 준수를 위해 만 19세 이상 성인 확인을 완료해 주세요.');
      return;
    }
    onComplete({
      campus,
      email: email.trim() || (campus === '인하대학교' ? 'student@inha.edu' : 'student@itc.ac.kr'),
      department:
        campus === '인하대학교'
          ? '인하대학교 컴퓨터공학과 23학번'
          : '인하공업전문대학 컴퓨터정보공학과',
      is_verified: true,
      is_adult_verified: true,
    });
  };

  return (
    <div className="min-h-screen bg-[#F5F6FA] pb-28">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200/70">
        <div className="max-w-2xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <GraduationCap className="w-6 h-6 text-[#132347]" />
            <span className="text-[17px] font-extrabold tracking-tight text-[#132347] whitespace-nowrap">
              후문모여
            </span>
          </div>
          <div className="flex items-center gap-2">
            <DbStatusBadge connected={dbConnected} />
            <span className="px-3 py-1 rounded-full bg-[#EEF1FC] text-[#132347] text-xs font-semibold tabular-nums whitespace-nowrap">
              {stepProgress}
            </span>
          </div>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 pt-4 space-y-5">
        {/* Hero Navy Banner */}
        <section className="rounded-2xl bg-gradient-to-br from-[#16284F] to-[#111E3C] text-white p-5 shadow-md shadow-[#132347]/15">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FF8A00] text-[#111827] text-xs font-bold mb-3.5">
            <Lock className="w-3.5 h-3.5" />
            <span>인하인 전용 시크릿 단체 할인</span>
          </div>
          <h1 className="text-[22px] sm:text-2xl font-extrabold leading-snug tracking-tight text-balance">
            후문 48개 제휴 매장
            <br />
            <span className="text-[#FF9E2C]">평균 15% 추가 혜택</span> 잠금 해제
          </h1>
          <p className="mt-2.5 text-[13.5px] leading-relaxed text-slate-300">
            개강총회·동아리 뒤풀이 단체석 우선 예약과 학생 전용 세트 혜택을 바로 확인하세요.
          </p>
        </section>

        {/* Verified Count Line */}
        <div className="flex items-center gap-2 px-1 text-[13px] font-medium text-slate-600">
          <span className="w-2 h-2 rounded-full bg-[#10A36C] shrink-0" />
          <span className="tabular-nums">
            현재 <strong className="text-slate-900 font-bold">3,840명</strong>의 인하대·인하공전 재학생 인증 완료
          </span>
        </div>

        {/* Step 1: Campus Selection */}
        <section>
          <div className="flex items-center justify-between mb-2.5 px-0.5">
            <h2 className="text-[15px] font-bold text-slate-900">Step 1. 학교 선택</h2>
            <span className="text-xs text-slate-500">재학 중인 캠퍼스</span>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => handleCampusChange('인하대학교')}
              className={`rounded-2xl p-4 text-left border transition-all min-h-[112px] flex flex-col justify-between ${
                campus === '인하대학교'
                  ? 'bg-white border-2 border-[#132347] shadow-sm'
                  : 'bg-white border-slate-200 hover:border-slate-300'
              }`}
            >
              <div className="flex items-center justify-between w-full">
                <span className="w-9 h-9 rounded-full bg-[#EEF1FC] text-[#132347] flex items-center justify-center">
                  <Landmark className="w-4 h-4" />
                </span>
                <span
                  className={`w-5 h-5 rounded-full flex items-center justify-center border ${
                    campus === '인하대학교'
                      ? 'bg-[#132347] border-[#132347] text-white'
                      : 'border-slate-300 bg-white'
                  }`}
                >
                  {campus === '인하대학교' && <Check className="w-3 h-3" strokeWidth={3} />}
                </span>
              </div>
              <div className="mt-3">
                <div className="text-[15px] font-bold text-slate-900">인하대학교</div>
                <div className="text-xs text-slate-500 mt-0.5">@inha.edu</div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => handleCampusChange('인하공업전문대학')}
              className={`rounded-2xl p-4 text-left border transition-all min-h-[112px] flex flex-col justify-between ${
                campus === '인하공업전문대학'
                  ? 'bg-white border-2 border-[#132347] shadow-sm'
                  : 'bg-white border-slate-200 hover:border-slate-300'
              }`}
            >
              <div className="flex items-center justify-between w-full">
                <span className="w-9 h-9 rounded-full bg-slate-100 text-slate-600 flex items-center justify-center">
                  <Building2 className="w-4 h-4" />
                </span>
                <span
                  className={`w-5 h-5 rounded-full flex items-center justify-center border ${
                    campus === '인하공업전문대학'
                      ? 'bg-[#132347] border-[#132347] text-white'
                      : 'border-slate-300 bg-white'
                  }`}
                >
                  {campus === '인하공업전문대학' && <Check className="w-3 h-3" strokeWidth={3} />}
                </span>
              </div>
              <div className="mt-3">
                <div className="text-[15px] font-bold text-slate-900">인하공업전문대학</div>
                <div className="text-xs text-slate-500 mt-0.5">@itc.ac.kr</div>
              </div>
            </button>
          </div>
        </section>

        {/* Step 2: Student Auth Method */}
        <section>
          <h2 className="text-[15px] font-bold text-slate-900 mb-2.5 px-0.5">
            Step 2. 재학생 인증 방식 선택
          </h2>
          <div className="bg-white rounded-2xl border border-slate-200/80 p-4 space-y-4">
            <div className="grid grid-cols-2 p-1 rounded-xl bg-slate-100">
              <button
                type="button"
                onClick={() => setAuthMethod('webmail')}
                className={`min-h-[40px] rounded-lg text-xs sm:text-[13px] font-semibold transition-all whitespace-nowrap ${
                  authMethod === 'webmail'
                    ? 'bg-white text-[#132347] shadow-xs'
                    : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                학교 웹메일 인증
              </button>
              <button
                type="button"
                onClick={() => setAuthMethod('ocr')}
                className={`min-h-[40px] rounded-lg text-xs sm:text-[13px] font-semibold transition-all whitespace-nowrap ${
                  authMethod === 'ocr'
                    ? 'bg-white text-[#132347] shadow-xs'
                    : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                모바일 학생증 인증(OCR)
              </button>
            </div>

            {authMethod === 'webmail' ? (
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                    학교 이메일 주소
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder={
                        campus === '인하대학교' ? 'student@inha.edu' : 'student@itc.ac.kr'
                      }
                      className="flex-1 min-w-0 h-11 px-3.5 rounded-xl border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-[#132347]"
                    />
                    <button
                      type="button"
                      onClick={handleSendCode}
                      className="h-11 px-4 rounded-xl bg-[#132347] hover:bg-[#1d3468] text-white text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-colors"
                    >
                      인증코드 전송
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                    인증번호 6자리
                  </label>
                  <input
                    type="text"
                    maxLength={6}
                    value={authCode}
                    onChange={(e) => setAuthCode(e.target.value)}
                    placeholder="인증번호 6자리 입력"
                    className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm text-slate-900 tabular-nums focus:outline-none focus:border-[#132347]"
                  />
                </div>

                <div className="flex items-center justify-between pt-1 text-xs">
                  <span className="text-slate-500">웹메일 접속이 어렵나요?</span>
                  <button
                    type="button"
                    onClick={handleUploadId}
                    className="font-semibold text-[#132347] underline underline-offset-2 hover:text-[#FF8A00]"
                  >
                    모바일 학생증 캡처 업로드
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-5 text-center">
                  <Upload className="w-6 h-6 text-[#132347] mx-auto mb-2" />
                  <p className="text-sm font-semibold text-slate-800">
                    {ocrFileName ?? `${campus} 모바일 학생증 캡처 업로드`}
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    인하대 포털/모바일 학생증 화면을 올리면 학번·재학 여부를 자동 확인합니다.
                  </p>
                  <button
                    type="button"
                    onClick={handleUploadId}
                    className="mt-3 min-h-[40px] px-4 py-2 rounded-xl bg-[#132347] text-white text-xs font-semibold hover:bg-[#1d3468]"
                  >
                    {ocrFileName ? '학생증 재업로드' : '모바일 학생증 샘플 업로드'}
                  </button>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Step 3: Adult Verification */}
        <section>
          <h2 className="text-[15px] font-bold text-slate-900 mb-2.5 px-0.5">
            Step 3. 성인 확인
          </h2>
          <div className="bg-white rounded-2xl border border-slate-200/80 p-4 space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="text-[15px] font-bold text-slate-900">
                  만 19세 이상 성인 확인 (필수)
                </div>
                <p className="text-xs text-slate-500 leading-relaxed mt-1">
                  후문 술집·호프 단체 예약 시 주류법 준수를 위해 1회 성인 인증이 필요합니다.
                </p>
              </div>
              <ShieldCheck className="w-5 h-5 text-[#132347] shrink-0 mt-0.5" />
            </div>

            <button
              type="button"
              onClick={() => setAdultVerified((prev) => !prev)}
              className={`w-full min-h-[46px] px-3.5 py-2.5 rounded-xl flex items-center gap-2.5 text-left transition-colors ${
                adultVerified
                  ? 'bg-[#E6F7EF] text-[#0E6D4B]'
                  : 'bg-slate-100 text-slate-600'
              }`}
            >
              <span
                className={`w-5 h-5 rounded-md flex items-center justify-center shrink-0 ${
                  adultVerified ? 'bg-[#132347] text-white' : 'bg-white border border-slate-300'
                }`}
              >
                {adultVerified && <Check className="w-3.5 h-3.5" strokeWidth={3} />}
              </span>
              <span className="text-xs sm:text-[13px] font-semibold">
                생년월일 / PASS 본인인증 완료 (만 19세 이상)
              </span>
            </button>

            <button
              type="button"
              onClick={handleAdultVerify}
              className="w-full min-h-[44px] rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 text-sm font-semibold flex items-center justify-center gap-2 transition-colors"
            >
              <UserCheck className="w-4 h-4 text-[#132347]" />
              <span>성인 본인인증 하기</span>
            </button>
          </div>
        </section>

        {feedback && (
          <div className="rounded-xl bg-[#EEF1FC] text-[#132347] px-4 py-2.5 text-xs font-medium">
            {feedback}
          </div>
        )}
      </main>

      {/* Sticky Bottom CTA */}
      <div className="fixed bottom-0 left-0 right-0 z-30 bg-white/95 backdrop-blur-md border-t border-slate-200/70 px-4 py-3">
        <div className="max-w-2xl mx-auto">
          <button
            type="button"
            onClick={handleSubmit}
            className="w-full min-h-[50px] rounded-2xl bg-[#FF8A00] hover:bg-[#e67a00] active:scale-[0.99] text-[#111827] font-bold text-[15px] shadow-md shadow-[#FF8A00]/20 transition-all"
          >
            재학생·성인 인증 완료하고 후문 매장 보기
          </button>
        </div>
      </div>
    </div>
  );
}
