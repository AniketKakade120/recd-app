import React from 'react';
import { useApp } from '@/lib/context';
import { Bell, UserPlus, Film, Star, CheckCircle, X, Trash2 } from 'lucide-react';
import Link from 'next/link';

interface NotificationDropdownProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function NotificationDropdown({ isOpen, onClose }: NotificationDropdownProps) {
  const { notifications, markNotificationAsRead, markAllNotificationsAsRead, deleteNotification } = useApp();

  if (!isOpen) return null;

  const unreadCount = notifications.filter(n => !n.read).length;

  const getIcon = (type: string) => {
    switch (type) {
      case 'crew_request_received': return <UserPlus className="w-4 h-4 text-cinema-red" />;
      case 'crew_request_accepted': return <CheckCircle className="w-4 h-4 text-emerald-400" />;
      case 'recommendation_received': return <Film className="w-4 h-4 text-purple-400" />;
      case 'verdict_received': return <Star className="w-4 h-4 text-yellow-400" />;
      default: return <Bell className="w-4 h-4 text-bone/60" />;
    }
  };

  const getLink = (notification: any) => {
    switch (notification.type) {
      case 'crew_request_received':
      case 'crew_request_accepted':
        return '/profile?tab=crew';
      case 'recommendation_received':
      case 'verdict_received':
        return `/title/${notification.resource_id || notification.resourceId}`;
      default:
        return '#';
    }
  };

  return (
    <>
      {/* Backdrop for mobile closing (<md) */}
      <div
        className="fixed inset-0 z-[60] bg-black/60 backdrop-blur-sm md:hidden animate-in fade-in"
        onClick={onClose}
      />

      <div
        className="
          fixed bottom-0 left-0 right-0 z-[70] flex flex-col bg-[#0c0c0e] border-t border-white/[0.1] rounded-t-3xl max-h-[85dvh] overflow-hidden shadow-[0_-12px_40px_rgba(0,0,0,0.65)]
          md:absolute md:bottom-auto md:left-auto md:right-0 md:top-full md:mt-2 md:w-[340px] md:max-h-none md:rounded-xl md:border md:border-white/10 md:shadow-[0_24px_70px_rgba(2,0,0,0.42)]
          origin-bottom md:origin-top-right animate-in slide-in-from-bottom-8 md:slide-in-from-bottom-0 md:fade-in md:zoom-in-95 duration-200
        "
      >
        {/* Mobile grab pill */}
        <div className="md:hidden pt-2.5 pb-1 flex justify-center bg-[#121214]" aria-hidden="true">
          <div className="w-10 h-1 rounded-full bg-white/20" />
        </div>

        <div className="flex items-center justify-between px-4 py-3 border-b border-white/5 bg-[#121214]">
          <h3 className="text-xs font-bold text-bone uppercase tracking-widest">Notifications</h3>
          <div className="flex items-center gap-2">
            {unreadCount > 0 && (
              <button
                onClick={() => markAllNotificationsAsRead()}
                className="min-h-[36px] px-2 text-xs text-bone/60 hover:text-bone transition-colors"
              >
                Mark all read
              </button>
            )}
            <button
              onClick={onClose}
              aria-label="Close notifications"
              className="md:hidden w-10 h-10 -mr-1.5 flex items-center justify-center text-bone/60 hover:text-bone rounded-full hover:bg-white/10 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto overscroll-contain pb-[env(safe-area-inset-bottom)] md:max-h-[400px]">
          {notifications.length === 0 ? (
            <div className="px-4 py-10 text-center flex flex-col items-center">
              <Bell className="w-8 h-8 text-white/15 mb-2" />
              <p className="text-sm text-bone/45">You&apos;re all caught up.</p>
            </div>
          ) : (
            <div className="flex flex-col">
              {notifications.map((notif) => (
                <Link
                  key={notif.id}
                  href={getLink(notif)}
                  className={`relative group flex gap-3 p-4 pr-12 border-b border-white/5 transition-colors hover:bg-white/[0.02] active:bg-white/[0.04] ${
                    !notif.read ? 'bg-white/[0.04]' : ''
                  }`}
                  onClick={() => {
                    markNotificationAsRead(notif.id);
                    onClose();
                  }}
                >
                  {!notif.read && (
                    <div className="absolute left-1.5 top-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-cinema-red" />
                  )}

                  <div className="flex-shrink-0 mt-0.5">
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center border ${
                        !notif.read ? 'border-white/20 bg-white/5' : 'border-white/5 bg-transparent'
                      }`}
                    >
                      {getIcon(notif.type)}
                    </div>
                  </div>

                  <div className="flex-1 min-w-0">
                    <p className={`text-sm leading-snug ${!notif.read ? 'text-bone font-medium' : 'text-bone/70'}`}>
                      {notif.title}
                    </p>
                    {notif.body && (
                      <p className="text-xs text-bone/50 mt-0.5 line-clamp-2 leading-relaxed">
                        {notif.body}
                      </p>
                    )}
                    <p className="text-[10px] text-bone/35 mt-1.5 uppercase tracking-wider">
                      {new Date(notif.createdAt || new Date()).toLocaleDateString(undefined, {
                        month: 'short',
                        day: 'numeric',
                      })}
                    </p>
                  </div>

                  <button
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      deleteNotification(notif.id);
                    }}
                    aria-label="Delete notification"
                    className="opacity-100 md:opacity-0 md:group-hover:opacity-100 w-9 h-9 flex items-center justify-center text-bone/40 hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-all absolute right-2 top-1/2 -translate-y-1/2"
                    title="Delete"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
