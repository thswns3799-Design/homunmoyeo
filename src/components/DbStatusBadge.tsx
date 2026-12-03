interface DbStatusBadgeProps {
  connected: boolean;
}

export function DbStatusBadge({ connected }: DbStatusBadgeProps) {
  return (
    <span
      title={connected ? 'Supabase 데이터베이스 연결됨' : '로컬 목업 저장 모드'}
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold whitespace-nowrap shrink-0 border ${
        connected
          ? 'bg-[#E6F7EF] text-[#0F8A5F] border-[#BDE8D5]'
          : 'bg-slate-100 text-slate-600 border-slate-200'
      }`}
    >
      <span
        className={`w-1.5 h-1.5 rounded-full shrink-0 ${
          connected ? 'bg-[#10A36C]' : 'bg-slate-400'
        }`}
      />
      <span>{connected ? 'DB 연결됨' : '목업 모드'}</span>
    </span>
  );
}
