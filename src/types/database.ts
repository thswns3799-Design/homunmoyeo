export type StoreCategory =
  | '호프/술집'
  | '고깃집'
  | '포차/이자카야'
  | '밥집/한식·분식'
  | '대형룸/단체석';

export interface Store {
  id: string;
  name: string;
  category: StoreCategory;
  location_zone: string;
  max_capacity: number;
  price_per_person_krw: number;
  room_type: string;
  urgency_badge: string | null;
  rating: number;
  image_url: string | null;
  created_at: string;
}

export interface GroupRequest {
  id: string;
  meetup_name: string;
  meetup_type: string;
  headcount: number;
  meetup_datetime: string;
  budget_per_person_krw: number;
  preferred_categories: string[];
  special_request: string | null;
  organizer_email: string;
  status: string;
  created_at: string;
}

export type NewGroupRequestInput = Omit<GroupRequest, 'id' | 'status' | 'created_at'>;

export interface ConfirmedBooking {
  id: string;
  meetup_name: string;
  store_id: string;
  store_name: string;
  store_image: string;
  date_label: string;
  room_label: string;
  confirmed_headcount: number;
  deposit_krw: number;
  settled_count: number;
  total_count: number;
  collected_krw: number;
  target_krw: number;
  d_day_label: string;
  status: '진행 중' | '이용 완료' | '취소·환불';
}

export interface ChatMessage {
  id: string;
  sender: 'owner' | 'student' | 'quote';
  sender_name: string;
  time_label: string;
  content: string;
  quote_detail?: {
    summary: string;
    deposit_krw: number;
    service_badge: string;
    confirmed?: boolean;
  };
}

export interface StudentProfile {
  campus: '인하대학교' | '인하공업전문대학';
  email: string;
  name: string;
  department: string;
  role_badge: string;
  is_verified: boolean;
  is_adult_verified: boolean;
  no_show_zero_rate: number;
  recent_bookings_count: number;
  promise_grade: string;
  promise_score: number;
  avatar_url: string;
}

export type AppScreen =
  | 'onboarding'
  | 'home'
  | 'detail'
  | 'create'
  | 'bookings'
  | 'chat'
  | 'profile';
