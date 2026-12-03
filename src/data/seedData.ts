import type {
  ChatMessage,
  ConfirmedBooking,
  GroupRequest,
  Store,
  StoreCategory,
  StudentProfile,
} from '../types/database';

export const STORE_IMAGES = {
  pocha: '/src/assets/images/store_pocha_group_1796300249170.jpg',
  bbq: '/src/assets/images/store_bbq_grill_1796300249056.jpg',
  izakaya: '/src/assets/images/store_izakaya_pub_1796300248971.jpg',
  bistro: '/src/assets/images/store_korean_bistro_1796300249498.jpg',
  privateRoom: '/src/assets/images/store_private_room_1796300250489.jpg',
  avatar: '/src/assets/images/student_avatar_inha_1796300250760.jpg',
};

export function getFallbackStoreImage(category: StoreCategory | string): string {
  switch (category) {
    case '고깃집':
      return STORE_IMAGES.bbq;
    case '포차/이자카야':
      return STORE_IMAGES.izakaya;
    case '밥집/한식·분식':
      return STORE_IMAGES.bistro;
    case '대형룸/단체석':
      return STORE_IMAGES.privateRoom;
    case '호프/술집':
    default:
      return STORE_IMAGES.pocha;
  }
}

export const SEED_STORES: Store[] = [
  {
    id: '11111111-1111-4111-8111-111111111101',
    name: '비룡포차 인하대후문점',
    category: '호프/술집',
    location_zone: '인하대 후문 앞 도보 2분 · 문화의거리 메인 골목',
    max_capacity: 42,
    price_per_person_krw: 14900,
    room_type: '16인 프라이빗 룸 2개',
    urgency_badge: '금요일 19시 20인룸 잔여 1석',
    rating: 4.9,
    image_url: STORE_IMAGES.pocha,
    created_at: '2026-03-01T09:00:00Z',
  },
  {
    id: '11111111-1111-4111-8111-111111111102',
    name: '후문사거리 왕소금구이',
    category: '고깃집',
    location_zone: '후문 사거리 방면 도보 4분 · 1층 대형 홀',
    max_capacity: 30,
    price_per_person_krw: 17500,
    room_type: '단체 연결 테이블 8조',
    urgency_badge: null,
    rating: 4.8,
    image_url: STORE_IMAGES.bbq,
    created_at: '2026-03-01T08:30:00Z',
  },
  {
    id: '11111111-1111-4111-8111-111111111103',
    name: '별밤 이자카야 인하점',
    category: '포차/이자카야',
    location_zone: '문화의거리 로데오 중간 · GS25 옆 2층',
    max_capacity: 28,
    price_per_person_krw: 16500,
    room_type: '원목 파티션 부스 6실',
    urgency_badge: '오늘 19시 부스 2석 남음',
    rating: 4.8,
    image_url: STORE_IMAGES.izakaya,
    created_at: '2026-03-01T08:00:00Z',
  },
  {
    id: '11111111-1111-4111-8111-111111111104',
    name: '인하관 앞 황소식당',
    category: '밥집/한식·분식',
    location_zone: '인하대 후문 횡단보도 1분 · 인하공전 연결로',
    max_capacity: 36,
    price_per_person_krw: 11900,
    room_type: '식사 전용 36인 홀 전체 대관 가능',
    urgency_badge: null,
    rating: 4.7,
    image_url: STORE_IMAGES.bistro,
    created_at: '2026-03-01T07:30:00Z',
  },
  {
    id: '11111111-1111-4111-8111-111111111105',
    name: '용현동 더라운지 대형룸',
    category: '대형룸/단체석',
    location_zone: '인하대 후문 도보 3분 · 파스쿠찌 뒷골목 3층',
    max_capacity: 50,
    price_per_person_krw: 18900,
    room_type: '30인·50인 단독 방음 대형룸 + 빔프로젝터',
    urgency_badge: '개강총회 인기 1위 · 대형스크린',
    rating: 4.9,
    image_url: STORE_IMAGES.privateRoom,
    created_at: '2026-03-01T07:00:00Z',
  },
  {
    id: '11111111-1111-4111-8111-111111111106',
    name: '청춘맥주 & 치킨 인하후문점',
    category: '호프/술집',
    location_zone: '문화의거리 입구 도보 1분 · 지하 1층',
    max_capacity: 45,
    price_per_person_krw: 13500,
    room_type: '24인 반독립 공간 + 20인 연결석',
    urgency_badge: '생맥주 1+1 학과 제휴',
    rating: 4.7,
    image_url: STORE_IMAGES.pocha,
    created_at: '2026-03-01T06:30:00Z',
  },
];

export const INITIAL_GROUP_REQUESTS: GroupRequest[] = [
  {
    id: '22222222-2222-4222-8222-222222222201',
    meetup_name: '공과대학 학생회 복지국 회식',
    meetup_type: '동아리 뒤풀이',
    headcount: 20,
    meetup_datetime: '2026-03-20T18:30:00+09:00',
    budget_per_person_krw: 20000,
    preferred_categories: ['고깃집', '호프/술집'],
    special_request: '불판 5개 이상 배치 및 음료 서비스 가능 여부 알려주세요',
    organizer_email: 'kim.inha@inha.edu',
    status: '견적 3건 도착',
    created_at: '2026-03-10T10:15:00Z',
  },
];

export const INITIAL_CONFIRMED_BOOKINGS: ConfirmedBooking[] = [
  {
    id: 'bk-2026-01',
    meetup_name: '2026-2 컴공 23학번 개강총회',
    store_id: '11111111-1111-4111-8111-111111111101',
    store_name: '비룡포차 인하대후문점',
    store_image: STORE_IMAGES.pocha,
    date_label: '3/13(금) 19:00',
    room_label: '16인 프라이빗 룸',
    confirmed_headcount: 16,
    deposit_krw: 40000,
    settled_count: 14,
    total_count: 16,
    collected_krw: 252000,
    target_krw: 288000,
    d_day_label: 'D-2',
    status: '진행 중',
  },
];

export const INITIAL_CHAT_MESSAGES: ChatMessage[] = [
  {
    id: 'msg-1',
    sender: 'owner',
    sender_name: '비룡포차 사장님',
    time_label: '오후 2:14',
    content:
      '안녕하세요 컴공 23학번 총무님! 16명~18명 프라이빗 룸 배정 가능하고, 후문모여 학생 예약이라 계란찜+음료 3병 서비스 드릴게요!',
  },
  {
    id: 'msg-2',
    sender: 'quote',
    sender_name: '사장님 확정 견적서',
    time_label: '오후 2:15',
    content: '16인 룸 + 개총 세트 4개 · 예약금 40,000원(당일 전액 차감)',
    quote_detail: {
      summary: '16인 룸 + 개총 세트 4개 · 예약금 40,000원(당일 전액 차감)',
      deposit_krw: 40000,
      service_badge: '서비스 포함',
      confirmed: false,
    },
  },
  {
    id: 'msg-3',
    sender: 'student',
    sender_name: '나 (총무)',
    time_label: '오후 2:18',
    content:
      '감사합니다! 인원 16명 확정됐고, 내일 모임원 1/N 정산 끝나자마자 예약금 바로 결제할게요!',
  },
];

export const DEFAULT_PROFILE: StudentProfile = {
  campus: '인하대학교',
  email: 'kim.inha@inha.edu',
  name: '김인하',
  department: '인하대학교 컴퓨터공학과 23학번',
  role_badge: '공과대학 학생회 복지국 · 총무 대표 인증',
  is_verified: true,
  is_adult_verified: true,
  no_show_zero_rate: 99,
  recent_bookings_count: 12,
  promise_grade: 'A+',
  promise_score: 4.5,
  avatar_url: STORE_IMAGES.avatar,
};

export const STORE_TRUST_TAGS: Record<string, string> = {
  '11111111-1111-4111-8111-111111111101': '재학생 재방문율 89% · 노쇼 제로',
  '11111111-1111-4111-8111-111111111102': '지난달 동아리 뒤풀이 11건 진행',
  '11111111-1111-4111-8111-111111111103': '인하대 학과 제휴 15% 상시 할인',
  '11111111-1111-4111-8111-111111111104': '공강·저녁 동아리 식사 만족도 1위',
  '11111111-1111-4111-8111-111111111105': '대형룸 단독 문 닫힘 · 마이크 완비',
  '11111111-1111-4111-8111-111111111106': '새내기 환영회 최다 예약 매장',
};

export const PAST_BOOKING_HISTORY = [
  {
    id: 'hist-1',
    date: '2026.02.28',
    badge: '노쇼 제로 완료',
    badgeTone: 'mint' as const,
    title: '비룡포차 인하대후문점 · 22명',
    amount: '330,000원 (1인당 15,000원)',
  },
  {
    id: 'hist-2',
    date: '2025.12.18',
    badge: '사장님 칭찬 리뷰 받음',
    badgeTone: 'lavender' as const,
    title: '후문사거리 왕소금구이 · 18명',
    amount: '324,000원 (1인당 18,000원)',
  },
  {
    id: 'hist-3',
    date: '2025.11.07',
    badge: '노쇼 제로 완료',
    badgeTone: 'mint' as const,
    title: '용현동 더라운지 대형룸 · 32명',
    amount: '576,000원 (1인당 18,000원)',
  },
];

export const STUDENT_REVIEWS = [
  {
    id: 'rev-1',
    storeName: '비룡포차 인하대후문점',
    rating: 5.0,
    date: '2026.02.28',
    content:
      '"인하대 후문 메인 골목에서 20명 넘게 들어가기 딱 좋고, 1/N 정산 링크 덕분에 회비 걷기 편했어요!"',
    ownerReply: '사장님 답글: 약속학점 A+ 팀답게 매너 최고였습니다!',
  },
  {
    id: 'rev-2',
    storeName: '후문사거리 왕소금구이',
    rating: 4.9,
    date: '2025.12.18',
    content:
      '"종강총회로 18명 예약했는데 불판 미리 세팅해주시고 된장찌개 서비스도 챙겨주셔서 다들 만족했습니다."',
    ownerReply: '사장님 답글: 다음 개강총회 때도 꼭 들러주세요!',
  },
];
