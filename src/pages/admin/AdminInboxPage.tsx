import { useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { CheckCircle2, Mail, Trash2 } from 'lucide-react';
import {
  adminDeleteInquiry,
  adminFetchInbox,
  adminToggleInquiryRead,
} from '../../services/api';
import type { Inquiry, NewsletterSubscriber } from '../../types';

interface AdminContext {
  refreshUnread: (count: number) => void;
}

export function AdminInboxPage() {
  const { refreshUnread } = useOutletContext<AdminContext>();
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [subscribers, setSubscribers] = useState<NewsletterSubscriber[]>([]);

  async function load() {
    const data = await adminFetchInbox();
    setInquiries(data.inquiries);
    setSubscribers(data.subscribers);
    refreshUnread(data.inquiries.filter((i) => !i.read).length);
  }

  useEffect(() => {
    void load();
  }, []);

  async function toggleRead(inq: Inquiry) {
    await adminToggleInquiryRead(inq.id, !inq.read);
    await load();
  }

  async function removeInquiry(id: number) {
    await adminDeleteInquiry(id);
    await load();
  }

  return (
    <div className="space-y-8">
      <div>
        <span className="font-mono text-xs font-semibold text-[#2563EB] uppercase">
          Client Communications
        </span>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight text-[#0F172A] sm:text-3xl">
          Inbox &amp; Newsletter Subscribers
        </h1>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-3 lg:col-span-2">
          <h2 className="text-sm font-semibold text-[#334155]">
            Client Inquiries ({inquiries.length})
          </h2>
          {inquiries.length === 0 ? (
            <div className="rounded-2xl border border-[#E8E8E3] bg-white p-8 text-center text-sm text-[#64748B]">
              No inquiries yet. Submissions from the public Condotel website appear here live.
            </div>
          ) : (
            inquiries.map((inq) => (
              <div
                key={inq.id}
                className={`rounded-2xl border p-5 transition-all ${
                  inq.read
                    ? 'border-[#E8E8E3] bg-white/80'
                    : 'border-[#2563EB]/30 bg-white shadow-[0_4px_20px_-2px_rgba(37,99,235,0.08)]'
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      {!inq.read && <span className="h-2 w-2 rounded-full bg-[#2563EB]" />}
                      <span className="font-mono text-xs font-semibold text-[#2563EB] uppercase">
                        {inq.topic || 'General Inquiry'}
                      </span>
                    </div>
                    <h3 className="mt-1 text-base font-semibold text-[#0F172A]">{inq.fullName}</h3>
                    <p className="text-xs text-[#64748B]">{inq.email}</p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => toggleRead(inq)}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[#E8E8E3] px-3 py-1 text-xs font-medium text-[#334155] hover:border-[#2563EB] hover:text-[#2563EB]"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      {inq.read ? 'Mark Unread' : 'Mark Read'}
                    </button>
                    <button
                      type="button"
                      onClick={() => removeInquiry(inq.id)}
                      className="cursor-pointer rounded-full border border-[#E8E8E3] p-1.5 text-rose-600 hover:bg-rose-50"
                      aria-label="Delete inquiry"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
                {inq.note && (
                  <p className="mt-3 rounded-xl bg-[#FAFAF8] p-3 text-sm leading-relaxed text-[#334155]">
                    {inq.note}
                  </p>
                )}
              </div>
            ))
          )}
        </div>

        <div className="space-y-3">
          <h2 className="text-sm font-semibold text-[#334155]">
            Newsletter Subscribers ({subscribers.length})
          </h2>
          <div className="rounded-2xl border border-[#E8E8E3] bg-white p-5">
            {subscribers.length === 0 ? (
              <p className="text-sm text-[#64748B]">No subscribers yet.</p>
            ) : (
              <ul className="divide-y divide-[#E8E8E3]">
                {subscribers.map((sub) => (
                  <li key={sub.id} className="flex items-center gap-2.5 py-2.5 text-sm">
                    <Mail className="h-4 w-4 text-[#2563EB]" />
                    <span className="truncate text-[#0F172A]">{sub.email}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
