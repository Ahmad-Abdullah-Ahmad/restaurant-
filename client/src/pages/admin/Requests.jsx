import { useState } from 'react';
import toast from 'react-hot-toast';
import { BellRing, CheckCircle2, Clock } from 'lucide-react';
import { api } from '../../lib/api';
import { useLive, useTick } from '../../lib/live';
import { timeAgo, clock } from '../../lib/utils';
import { PageHeader, Segmented, Empty } from '../../components/ui';
import { RequestIcon } from '../../components/Icons';

export default function Requests() {
  useTick(15000);
  const live = useLive();
  const [filter, setFilter] = useState('active');
  const all = (live.requests || []).slice().sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const list = all.filter((r) => (filter === 'active' ? r.status !== 'resolved' : filter === 'resolved' ? r.status === 'resolved' : true));

  const set = async (r, status) => {
    try {
      await api.patch(`/requests/${r.id}`, { status });
      toast.success(status === 'resolved' ? 'Request resolved' : 'Guest notified: staff on the way');
    } catch (e) { toast.error(e.message); }
  };

  const cols = [
    { key: 'open', title: 'Waiting', icon: BellRing, tone: 'bg-bubble-50' },
    { key: 'acknowledged', title: 'In progress', icon: Clock, tone: 'bg-butter-50' },
  ];

  return (
    <div>
      <PageHeader title="Service calls" icon={BellRing} sub="Waiter calls, cleaning, bill & guest requests from table QR.">
        <Segmented value={filter} onChange={setFilter} options={[{ value: 'active', label: 'Active' }, { value: 'resolved', label: 'Resolved' }, { value: 'all', label: 'All' }]} />
      </PageHeader>
      {filter === 'active' ? (
        <div className="grid md:grid-cols-2 gap-4">
          {cols.map(({ key, title, icon: Icon, tone }) => {
            const items = list.filter((r) => r.status === key);
            return (
              <div key={key} className={`rounded-4xl ${tone} p-4 min-h-[300px]`}>
                <h3 className="font-extrabold text-lg mb-3 flex items-center gap-2">
                  <Icon size={18} /> {title} <span className="text-ink-mute">({items.length})</span>
                </h3>
                <div className="space-y-3">
                  {items.map((r) => (
                    <div key={r.id} className={`card-solid p-3.5 sm:p-4 flex flex-wrap sm:flex-nowrap items-center gap-3 sm:gap-4 ${r.status === 'open' ? 'ring-2 ring-bubble-200' : ''}`}>
                      <div className={`h-12 w-12 sm:h-14 sm:w-14 rounded-2xl grid place-items-center shrink-0 ${r.status === 'open' ? 'bg-bubble-100 text-bubble-500' : 'bg-butter-100 text-amber-700'}`}>
                        <RequestIcon type={r.type} size={22} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-extrabold break-words">{r.tableName} · {r.label}</p>
                        {r.note && <p className="text-sm text-ink-soft break-words">"{r.note}"</p>}
                        <p className="text-xs text-ink-mute font-semibold">{timeAgo(r.createdAt)} {r.ackBy && `· ${r.ackBy} on it`}</p>
                      </div>
                      <div className="flex sm:flex-col gap-1.5 w-full sm:w-auto justify-end">
                        {r.status === 'open' && <button className="btn-lav btn-sm" onClick={() => set(r, 'acknowledged')}>On it</button>}
                        <button className="btn-mint btn-sm" onClick={() => set(r, 'resolved')}>Done</button>
                      </div>
                    </div>
                  ))}
                  {!items.length && <Empty icon={CheckCircle2} title="Nothing pending" />}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="card p-2">
          {list.map((r) => (
            <div key={r.id} className="flex flex-wrap items-center gap-2.5 sm:gap-3 px-3 sm:px-4 py-3 border-b border-lav-50 last:border-0 text-sm">
              <div className="h-9 w-9 rounded-xl bg-lav-50 text-lav-600 grid place-items-center shrink-0">
                <RequestIcon type={r.type} size={16} />
              </div>
              <span className="font-bold flex-1 min-w-[140px]">{r.tableName} · {r.label}</span>
              <span className="text-xs text-ink-mute">{clock(r.createdAt)}</span>
              <span className="chip bg-gray-100">{r.status}</span>
              {r.resolvedBy && <span className="text-xs text-ink-mute">by {r.resolvedBy}</span>}
            </div>
          ))}
          {!list.length && <Empty />}
        </div>
      )}
    </div>
  );
}
