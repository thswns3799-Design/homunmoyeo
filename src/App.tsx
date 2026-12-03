import { useEffect, useRef, useState } from 'react';
import { AlertCircle, CheckCircle2, X } from 'lucide-react';
import {
  fetchGroupRequests,
  fetchStores,
  insertGroupRequest,
  subscribeToGroupRequests,
  updateGroupRequestStatus,
} from './lib/supabase';
import {
  DEFAULT_PROFILE,
  getFallbackStoreImage,
  INITIAL_CHAT_MESSAGES,
  INITIAL_CONFIRMED_BOOKINGS,
} from './data/seedData';
import type {
  AppScreen,
  ChatMessage,
  ConfirmedBooking,
  GroupRequest,
  NewGroupRequestInput,
  Store,
  StudentProfile,
} from './types/database';
import { BottomNav, DesktopSidebar } from './components/BottomNav';
import { OnboardingScreen } from './components/OnboardingScreen';
import { HomeScreen } from './components/HomeScreen';
import { StoreDetailScreen } from './components/StoreDetailScreen';
import { CreateMeetupScreen } from './components/CreateMeetupScreen';
import { BookingsScreen } from './components/BookingsScreen';
import { ChatScreen } from './components/ChatScreen';
import { ProfileScreen } from './components/ProfileScreen';

const VERIFIED_SESSION_KEY = 'humun_moye_verified_v1';

interface ToastState {
  message: string;
  variant: 'success' | 'error';
}

export default function App() {
  const [screen, setScreen] = useState<AppScreen>(() => {
    try {
      return localStorage.getItem(VERIFIED_SESSION_KEY) === 'true' ? 'home' : 'onboarding';
    } catch {
      return 'onboarding';
    }
  });

  const [profile, setProfile] = useState<StudentProfile>(DEFAULT_PROFILE);
  const [dbConnected, setDbConnected] = useState(false);
  const [stores, setStores] = useState<Store[]>([]);
  const [loadingStores, setLoadingStores] = useState(true);

  const [groupRequests, setGroupRequests] = useState<GroupRequest[]>([]);
  const [loadingRequests, setLoadingRequests] = useState(true);

  const [selectedStore, setSelectedStore] = useState<Store | null>(null);
  const [chatStore, setChatStore] = useState<Store | undefined>(undefined);
  const [quickMeetupType, setQuickMeetupType] = useState('개강총회');

  const [bookings, setBookings] = useState<ConfirmedBooking[]>(INITIAL_CONFIRMED_BOOKINGS);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(INITIAL_CHAT_MESSAGES);
  const [globalToast, setGlobalToast] = useState<ToastState | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const triggerToast = (message: string, variant: 'success' | 'error' = 'success') => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    setGlobalToast({ message, variant });
    toastTimerRef.current = window.setTimeout(
      () => setGlobalToast(null),
      variant === 'error' ? 6000 : 2800
    );
  };

  useEffect(() => {
    let active = true;

    async function loadInitialData() {
      setLoadingStores(true);
      setLoadingRequests(true);

      const [storesRes, requestsRes] = await Promise.all([fetchStores(), fetchGroupRequests()]);
      if (!active) return;

      setStores(storesRes.data);
      setLoadingStores(false);

      setGroupRequests(requestsRes.data);
      setLoadingRequests(false);

      const connected =
        storesRes.source === 'supabase' &&
        requestsRes.source === 'supabase' &&
        !storesRes.error &&
        !requestsRes.error;
      setDbConnected(connected);

      if (storesRes.error) {
        triggerToast(`Supabase stores 조회 오류: ${storesRes.error}`, 'error');
      } else if (requestsRes.error) {
        triggerToast(`Supabase group_requests 조회 오류: ${requestsRes.error}`, 'error');
      }
    }

    loadInitialData();

    // Supabase Realtime subscription on group_requests (INSERT, UPDATE, DELETE)
    const unsubscribe = subscribeToGroupRequests({
      onInsert: (newRecord) => {
        setGroupRequests((prev) => {
          if (prev.some((item) => item.id === newRecord.id)) return prev;
          return [newRecord, ...prev];
        });
      },
      onUpdate: (updatedRecord) => {
        setGroupRequests((prev) =>
          prev.map((item) => (item.id === updatedRecord.id ? updatedRecord : item))
        );
      },
      onDelete: (deletedId) => {
        setGroupRequests((prev) => prev.filter((item) => item.id !== deletedId));
      },
    });

    return () => {
      active = false;
      unsubscribe();
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const handleOnboardingComplete = (updates: Partial<StudentProfile>) => {
    setProfile((prev) => ({ ...prev, ...updates }));
    try {
      localStorage.setItem(VERIFIED_SESSION_KEY, 'true');
    } catch {
      // Ignore storage errors
    }
    setScreen('home');
    triggerToast('재학생 및 성인 인증이 완료되었습니다.');
  };

  const handleSelectStore = (store: Store) => {
    setSelectedStore(store);
    setScreen('detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleConfirmBooking = (newBooking: ConfirmedBooking) => {
    setBookings((prev) => [newBooking, ...prev]);
    setScreen('bookings');
    triggerToast(`${newBooking.store_name} 단체 예약 및 예약금 결제가 완료되었습니다!`);
  };

  const handleCreateRequest = async (
    input: NewGroupRequestInput
  ): Promise<{ ok: boolean; error?: string }> => {
    const res = await insertGroupRequest(input);
    if (res.error || !res.data) {
      const errorMessage = res.error || '요청 등록 중 오류가 발생했습니다.';
      triggerToast(`Supabase group_requests 등록 오류: ${errorMessage}`, 'error');
      return { ok: false, error: errorMessage };
    }

    const created = res.data;
    setGroupRequests((prev) => {
      if (prev.some((item) => item.id === created.id)) return prev;
      return [created, ...prev];
    });
    setScreen('bookings');
    triggerToast('후문 매장에 한 번에 견적 요청이 전송되었습니다!');
    return { ok: true };
  };

  const handleSimulateQuotes = async (requestId: string) => {
    const res = await updateGroupRequestStatus(requestId, '견적 3건 도착');
    if (res.error) {
      triggerToast(`Supabase 상태 업데이트 오류: ${res.error}`, 'error');
      return;
    }
    if (res.data) {
      setGroupRequests((prev) =>
        prev.map((item) => (item.id === requestId ? res.data! : item))
      );
      triggerToast('매칭 매장 3곳에서 서비스 견적이 도착했습니다!');
    }
  };

  const handleAcceptQuoteForRequest = async (request: GroupRequest, store: Store) => {
    const res = await updateGroupRequestStatus(request.id, '예약 확정');
    if (res.error) {
      triggerToast(`Supabase 예약 확정 오류: ${res.error}`, 'error');
      return;
    }
    if (res.data) {
      setGroupRequests((prev) =>
        prev.map((item) => (item.id === request.id ? res.data! : item))
      );
    }

    const imgSrc = store.image_url || getFallbackStoreImage(store.category);
    const totalTarget = store.price_per_person_krw * request.headcount;
    const newBooking: ConfirmedBooking = {
      id: `bk-${Date.now()}`,
      meetup_name: request.meetup_name,
      store_id: store.id,
      store_name: store.name,
      store_image: imgSrc,
      date_label: new Date(request.meetup_datetime).toLocaleDateString('ko-KR', {
        month: 'numeric',
        day: 'numeric',
        weekday: 'short',
      }),
      room_label: store.room_type,
      confirmed_headcount: request.headcount,
      deposit_krw: 40000,
      settled_count: 1,
      total_count: request.headcount,
      collected_krw: store.price_per_person_krw,
      target_krw: totalTarget,
      d_day_label: 'D-3',
      status: '진행 중',
    };
    setBookings((prev) => [newBooking, ...prev]);
    setChatStore(store);
  };

  const handleSendMessage = (text: string) => {
    const nowLabel = new Date().toLocaleTimeString('ko-KR', {
      hour: 'numeric',
      minute: '2-digit',
    });
    const newMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      sender: 'student',
      sender_name: '나 (총무)',
      time_label: nowLabel,
      content: text,
    };
    setChatMessages((prev) => [...prev, newMsg]);

    setTimeout(() => {
      const ownerReply: ChatMessage = {
        id: `msg-reply-${Date.now()}`,
        sender: 'owner',
        sender_name: `${chatStore?.name ?? '비룡포차'} 사장님`,
        time_label: '방금 전',
        content:
          '네 확인했습니다! 인원 변동은 모임 하루 전까지 편하게 말씀 주시면 바로 반영해 드릴게요.',
      };
      setChatMessages((prev) => [...prev, ownerReply]);
    }, 800);
  };

  const handleConfirmChatQuote = (msgId: string) => {
    setChatMessages((prev) =>
      prev.map((m) =>
        m.id === msgId && m.quote_detail
          ? { ...m, quote_detail: { ...m.quote_detail, confirmed: true } }
          : m
      )
    );
  };

  const activeBookingCount =
    bookings.filter((b) => b.status === '진행 중').length +
    groupRequests.filter((r) => r.status !== '취소·환불' && r.status !== '이용 완료').length;

  return (
    <>
      {screen === 'onboarding' ? (
        <OnboardingScreen
          profile={profile}
          dbConnected={dbConnected}
          onComplete={handleOnboardingComplete}
        />
      ) : (
        <div className="min-h-screen bg-[#F5F6FA] lg:flex">
          <DesktopSidebar
            activeScreen={screen}
            onNavigate={(next) => {
              setScreen(next);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            profile={profile}
            dbConnected={dbConnected}
            activeBookingCount={activeBookingCount}
          />

          <div className="flex-1 min-w-0">
            {screen === 'home' && (
              <HomeScreen
                stores={stores}
                loading={loadingStores}
                profile={profile}
                dbConnected={dbConnected}
                onSelectStore={handleSelectStore}
                onQuickMeetup={(type) => {
                  setQuickMeetupType(type);
                  setScreen('create');
                }}
                onGoBookings={() => setScreen('bookings')}
              />
            )}

            {screen === 'detail' && selectedStore && (
              <StoreDetailScreen
                store={selectedStore}
                profile={profile}
                dbConnected={dbConnected}
                onBack={() => setScreen('home')}
                onConfirmBooking={handleConfirmBooking}
                onOpenChat={(store) => {
                  setChatStore(store);
                  setScreen('chat');
                }}
              />
            )}

            {screen === 'create' && (
              <CreateMeetupScreen
                stores={stores}
                profile={profile}
                dbConnected={dbConnected}
                initialMeetupType={quickMeetupType}
                onSubmitRequest={handleCreateRequest}
              />
            )}

            {screen === 'bookings' && (
              <BookingsScreen
                bookings={bookings}
                groupRequests={groupRequests}
                stores={stores}
                profile={profile}
                dbConnected={dbConnected}
                loadingRequests={loadingRequests}
                onUpdateBooking={(id, updates) =>
                  setBookings((prev) =>
                    prev.map((b) => (b.id === id ? { ...b, ...updates } : b))
                  )
                }
                onAcceptQuoteForRequest={handleAcceptQuoteForRequest}
                onSimulateQuotes={handleSimulateQuotes}
                onOpenChat={(store) => {
                  setChatStore(store);
                  setScreen('chat');
                }}
              />
            )}

            {screen === 'chat' && (
              <ChatScreen
                store={chatStore}
                dbConnected={dbConnected}
                messages={chatMessages}
                onBack={() => setScreen('bookings')}
                onSendMessage={handleSendMessage}
                onConfirmQuote={handleConfirmChatQuote}
              />
            )}

            {screen === 'profile' && (
              <ProfileScreen
                profile={profile}
                dbConnected={dbConnected}
                onUpdateProfile={(updates) => setProfile((prev) => ({ ...prev, ...updates }))}
                onReopenOnboarding={() => setScreen('onboarding')}
              />
            )}
          </div>

          {/* Show mobile BottomNav on primary tabs (hide on store detail sticky checkout screen) */}
          {screen !== 'detail' && (
            <BottomNav
              activeScreen={screen}
              onNavigate={(next) => {
                setScreen(next);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              profile={profile}
              activeBookingCount={activeBookingCount}
            />
          )}
        </div>
      )}

      {globalToast && (
        <div
          role={globalToast.variant === 'error' ? 'alert' : 'status'}
          className={`fixed top-16 left-1/2 -translate-x-1/2 z-50 max-w-[92vw] sm:max-w-lg px-4 py-2.5 rounded-2xl text-white text-xs font-semibold shadow-xl flex items-center gap-2 ${
            globalToast.variant === 'error' ? 'bg-rose-600' : 'bg-[#132347]'
          }`}
        >
          {globalToast.variant === 'error' ? (
            <AlertCircle className="w-4 h-4 text-white shrink-0" />
          ) : (
            <CheckCircle2 className="w-4 h-4 text-[#10A36C] shrink-0" />
          )}
          <span className="leading-snug break-words">{globalToast.message}</span>
          {globalToast.variant === 'error' && (
            <button
              type="button"
              onClick={() => setGlobalToast(null)}
              aria-label="오류 알림 닫기"
              className="ml-1 p-0.5 rounded-full hover:bg-white/20 shrink-0"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      )}
    </>
  );
}
