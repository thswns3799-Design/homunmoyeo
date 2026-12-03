import { createClient, type RealtimeChannel, type SupabaseClient } from '@supabase/supabase-js';
import type { GroupRequest, NewGroupRequestInput, Store } from '../types/database';
import { INITIAL_GROUP_REQUESTS, SEED_STORES } from '../data/seedData';

const SUPABASE_URL = 'https://bsgdhftqcfzksjwbdjxu.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_6B4MaXjE0mbqyZdVLhX4rA_RGHG7B_D';

export const isSupabaseConfigured =
  SUPABASE_URL.startsWith('http://') || SUPABASE_URL.startsWith('https://');

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
  : null;

const LOCAL_REQUESTS_KEY = 'humun_moye_group_requests_v1';

function readLocalRequests(): GroupRequest[] {
  try {
    const raw = localStorage.getItem(LOCAL_REQUESTS_KEY);
    if (!raw) {
      localStorage.setItem(LOCAL_REQUESTS_KEY, JSON.stringify(INITIAL_GROUP_REQUESTS));
      return INITIAL_GROUP_REQUESTS;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : INITIAL_GROUP_REQUESTS;
  } catch {
    return INITIAL_GROUP_REQUESTS;
  }
}

function writeLocalRequests(items: GroupRequest[]) {
  try {
    localStorage.setItem(LOCAL_REQUESTS_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage quota errors
  }
}

export async function fetchStores(): Promise<{
  data: Store[];
  source: 'supabase' | 'fallback';
  error: string | null;
}> {
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from('stores')
        .select(
          'id, name, category, location_zone, max_capacity, price_per_person_krw, room_type, urgency_badge, rating, image_url, created_at'
        )
        .order('rating', { ascending: false });

      if (error) {
        return { data: [], source: 'fallback', error: error.message };
      }
      return { data: (data ?? []) as Store[], source: 'supabase', error: null };
    } catch (err) {
      return {
        data: [],
        source: 'fallback',
        error: err instanceof Error ? err.message : 'stores 조회 중 네트워크 오류가 발생했습니다.',
      };
    }
  }
  return { data: SEED_STORES, source: 'fallback', error: null };
}

export async function fetchGroupRequests(): Promise<{
  data: GroupRequest[];
  source: 'supabase' | 'fallback';
  error: string | null;
}> {
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from('group_requests')
        .select(
          'id, meetup_name, meetup_type, headcount, meetup_datetime, budget_per_person_krw, preferred_categories, special_request, organizer_email, status, created_at'
        )
        .order('created_at', { ascending: false });

      if (error) {
        return { data: [], source: 'fallback', error: error.message };
      }
      return { data: (data ?? []) as GroupRequest[], source: 'supabase', error: null };
    } catch (err) {
      return {
        data: [],
        source: 'fallback',
        error:
          err instanceof Error
            ? err.message
            : 'group_requests 조회 중 네트워크 오류가 발생했습니다.',
      };
    }
  }
  return { data: readLocalRequests(), source: 'fallback', error: null };
}

export async function insertGroupRequest(
  input: NewGroupRequestInput
): Promise<{ data: GroupRequest | null; error: string | null }> {
  const payload = {
    meetup_name: input.meetup_name.trim(),
    meetup_type: input.meetup_type,
    headcount: Number(input.headcount),
    meetup_datetime: input.meetup_datetime,
    budget_per_person_krw: Number(input.budget_per_person_krw),
    preferred_categories: input.preferred_categories,
    special_request: input.special_request ? input.special_request.trim() : null,
    organizer_email: input.organizer_email.trim(),
    status: '견적 대기',
  };

  if (supabase) {
    try {
      const { data, error } = await supabase
        .from('group_requests')
        .insert([payload])
        .select(
          'id, meetup_name, meetup_type, headcount, meetup_datetime, budget_per_person_krw, preferred_categories, special_request, organizer_email, status, created_at'
        )
        .single();

      if (error) {
        return { data: null, error: error.message };
      }
      return { data: data as GroupRequest, error: null };
    } catch (err) {
      return {
        data: null,
        error: err instanceof Error ? err.message : '견적 요청 등록 중 오류가 발생했습니다.',
      };
    }
  }

  // Local fallback when placeholder credentials are active
  const newItem: GroupRequest = {
    id: crypto.randomUUID ? crypto.randomUUID() : `req-${Date.now()}`,
    ...payload,
    created_at: new Date().toISOString(),
  };
  const updated = [newItem, ...readLocalRequests()];
  writeLocalRequests(updated);

  if (typeof window !== 'undefined' && 'BroadcastChannel' in window) {
    const bc = new BroadcastChannel('humun_moye_group_requests');
    bc.postMessage({ type: 'INSERT', record: newItem });
    bc.close();
  }
  return { data: newItem, error: null };
}

export async function updateGroupRequestStatus(
  id: string,
  status: string
): Promise<{ data: GroupRequest | null; error: string | null }> {
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from('group_requests')
        .update({ status })
        .eq('id', id)
        .select(
          'id, meetup_name, meetup_type, headcount, meetup_datetime, budget_per_person_krw, preferred_categories, special_request, organizer_email, status, created_at'
        )
        .single();

      if (error) {
        return { data: null, error: error.message };
      }
      return { data: data as GroupRequest, error: null };
    } catch (err) {
      return {
        data: null,
        error: err instanceof Error ? err.message : '상태 업데이트 중 오류가 발생했습니다.',
      };
    }
  }

  const current = readLocalRequests();
  let updatedRecord: GroupRequest | null = null;
  const next = current.map((item) => {
    if (item.id === id) {
      updatedRecord = { ...item, status };
      return updatedRecord;
    }
    return item;
  });
  writeLocalRequests(next);
  if (updatedRecord && typeof window !== 'undefined' && 'BroadcastChannel' in window) {
    const bc = new BroadcastChannel('humun_moye_group_requests');
    bc.postMessage({ type: 'UPDATE', record: updatedRecord });
    bc.close();
  }
  return { data: updatedRecord, error: null };
}

export function subscribeToGroupRequests(handlers: {
  onInsert: (record: GroupRequest) => void;
  onUpdate: (record: GroupRequest) => void;
  onDelete: (id: string) => void;
}): () => void {
  let channel: RealtimeChannel | null = null;

  if (supabase) {
    channel = supabase
      .channel('group_requests_realtime')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'group_requests' },
        (payload) => {
          if (payload.new) {
            handlers.onInsert(payload.new as GroupRequest);
          }
        }
      )
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'group_requests' },
        (payload) => {
          if (payload.new) {
            handlers.onUpdate(payload.new as GroupRequest);
          }
        }
      )
      .on(
        'postgres_changes',
        { event: 'DELETE', schema: 'public', table: 'group_requests' },
        (payload) => {
          if (payload.old && 'id' in payload.old) {
            handlers.onDelete(String(payload.old.id));
          }
        }
      )
      .subscribe();
  }

  let bc: BroadcastChannel | null = null;
  if (typeof window !== 'undefined' && 'BroadcastChannel' in window) {
    bc = new BroadcastChannel('humun_moye_group_requests');
    bc.onmessage = (event) => {
      if (event.data?.type === 'INSERT' && event.data.record) {
        handlers.onInsert(event.data.record as GroupRequest);
      } else if (event.data?.type === 'UPDATE' && event.data.record) {
        handlers.onUpdate(event.data.record as GroupRequest);
      }
    };
  }

  return () => {
    if (channel && supabase) {
      supabase.removeChannel(channel);
    }
    if (bc) {
      bc.close();
    }
  };
}
