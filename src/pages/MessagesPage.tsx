import { FormEvent, useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { MessageCircle, Send } from 'lucide-react';
import { toast } from 'sonner';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Conversation, Message } from '../types';
import { Avatar } from '../components/common/Avatar';
import { EmptyState } from '../components/common/EmptyState';
import { cn, formatListingPrice, timeAgo } from '../utils/format';

export function MessagesPage() {
  const { session, refreshBadges } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeId, setActiveId] = useState<string | null>(searchParams.get('conversation'));
  const [messages, setMessages] = useState<Message[]>([]);
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  const loadConversations = async () => {
    if (!session) return;
    const list = await api.getConversations(session.userId);
    setConversations(list);
    if (!activeId && list.length > 0) {
      setActiveId(list[0].id);
    }
  };

  useEffect(() => {
    void loadConversations();
  }, [session]);

  useEffect(() => {
    if (!session || !activeId) return;
    api.getMessages(activeId, session.userId).then((msgs) => {
      setMessages(msgs);
      void refreshBadges();
      setConversations((prev) =>
        prev.map((c) => (c.id === activeId ? { ...c, unread_count: 0 } : c))
      );
    });
  }, [activeId, session]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length]);

  const activeConv = conversations.find((c) => c.id === activeId) || null;
  const otherPerson = activeConv?.participants.find((p) => p.id !== session?.userId);

  const handleSend = async (e: FormEvent) => {
    e.preventDefault();
    if (!session || !activeId || !draft.trim()) return;
    setSending(true);
    try {
      const msg = await api.sendMessage(activeId, session.userId, draft);
      setMessages((prev) => [...prev, msg]);
      setDraft('');
      await loadConversations();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not send message.');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="container-page py-8">
      <div className="mb-6">
        <p className="text-xs font-semibold uppercase tracking-widest text-terracotta-dark">
          Inbox
        </p>
        <h1 className="mt-1 font-serif text-3xl font-semibold text-ink">Campus Messages</h1>
      </div>

      {conversations.length === 0 ? (
        <EmptyState
          icon={MessageCircle}
          title="No conversations yet"
          description="Message a seller from any listing page to ask about condition or arrange a campus pickup."
          action={<Link to="/explore" className="btn-primary">Browse Listings</Link>}
        />
      ) : (
        <div className="grid min-h-[540px] grid-cols-1 overflow-hidden rounded-3xl border border-border bg-surface shadow-soft md:grid-cols-12">
          {/* Conversation List */}
          <aside className="border-b border-border md:col-span-4 md:border-b-0 md:border-r">
            <div className="divide-y divide-border/70">
              {conversations.map((conv) => {
                const peer = conv.participants.find((p) => p.id !== session?.userId);
                const selected = conv.id === activeId;
                return (
                  <button
                    key={conv.id}
                    type="button"
                    onClick={() => {
                      setActiveId(conv.id);
                      setSearchParams({ conversation: conv.id });
                    }}
                    className={cn(
                      'flex w-full items-start gap-3 p-4 text-left transition-colors hover:bg-sand/50',
                      selected && 'bg-sand/80'
                    )}
                  >
                    <Avatar src={peer?.avatar_url} name={peer?.full_name || 'Student'} size="md" />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate text-sm font-semibold text-ink">
                          {peer?.full_name || 'Campus Student'}
                        </span>
                        {conv.unread_count > 0 && (
                          <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-terracotta" />
                        )}
                      </div>
                      {conv.listing && (
                        <p className="truncate text-[11px] font-medium text-plum">
                          Re: {conv.listing.title}
                        </p>
                      )}
                      <p className="mt-0.5 truncate text-xs text-ink-muted">
                        {conv.last_message?.body || 'No messages yet'}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </aside>

          {/* Active Thread */}
          <section className="flex flex-col md:col-span-8">
            {activeConv ? (
              <>
                <div className="flex items-center justify-between gap-4 border-b border-border bg-ivory/60 px-5 py-3.5">
                  <div className="flex min-w-0 items-center gap-3">
                    <Avatar src={otherPerson?.avatar_url} name={otherPerson?.full_name || 'Student'} size="sm" />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-ink">
                        {otherPerson?.full_name || 'Campus Student'}
                      </p>
                      <p className="truncate text-xs text-ink-muted">
                        {otherPerson?.department} · {otherPerson?.academic_year}
                      </p>
                    </div>
                  </div>
                  {activeConv.listing && (
                    <Link
                      to={`/listing/${activeConv.listing.id}`}
                      className="hidden shrink-0 items-center gap-2 rounded-xl border border-border bg-surface px-3 py-1.5 text-xs hover:bg-sand sm:flex"
                    >
                      <span className="max-w-[160px] truncate font-semibold text-ink">
                        {activeConv.listing.title}
                      </span>
                      <span className="font-bold text-terracotta-dark">
                        {formatListingPrice(activeConv.listing)}
                      </span>
                    </Link>
                  )}
                </div>

                <div className="flex-1 space-y-3 overflow-y-auto p-5 max-h-[420px]">
                  {messages.map((m) => {
                    const isMine = m.sender_id === session?.userId;
                    return (
                      <div key={m.id} className={cn('flex', isMine ? 'justify-end' : 'justify-start')}>
                        <div
                          className={cn(
                            'max-w-[78%] rounded-2xl px-4 py-2.5 text-sm shadow-sm',
                            isMine
                              ? 'rounded-br-sm bg-plum text-ivory'
                              : 'rounded-bl-sm border border-border bg-ivory text-ink'
                          )}
                        >
                          <p className="leading-relaxed">{m.body}</p>
                          <p
                            className={cn(
                              'mt-1 text-[10px]',
                              isMine ? 'text-ivory/65' : 'text-ink-subtle'
                            )}
                          >
                            {timeAgo(m.created_at)}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                  <div ref={bottomRef} />
                </div>

                <form onSubmit={handleSend} className="flex items-center gap-2 border-t border-border p-4">
                  <input
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    placeholder="Write a message about pickup, timing, or questions..."
                    className="input-field rounded-full"
                  />
                  <button
                    type="submit"
                    disabled={sending || !draft.trim()}
                    className="btn-primary shrink-0 px-5"
                  >
                    <Send className="h-4 w-4" />
                  </button>
                </form>
              </>
            ) : null}
          </section>
        </div>
      )}
    </div>
  );
}
