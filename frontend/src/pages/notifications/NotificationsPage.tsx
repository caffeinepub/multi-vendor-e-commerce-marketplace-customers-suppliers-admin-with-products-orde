import { useNavigate } from '@tanstack/react-router';
import { Bell, Package, Store, AlertCircle, CheckCircle, XCircle, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import RequireAuth from '../../components/auth/RequireAuth';
import {
  useGetNotifications,
  useMarkNotificationAsRead,
  useMarkAllNotificationsAsRead,
  useDeleteNotification,
} from '../../hooks/useQueries';
import { NotificationType } from '../../backend';
import { formatDistanceToNow } from 'date-fns';
import { toast } from 'sonner';

function getNotificationIcon(type: NotificationType) {
  switch (type) {
    case NotificationType.orderPlaced:
      return <Package className="h-5 w-5 text-blue-500" />;
    case NotificationType.orderStatusChanged:
      return <Package className="h-5 w-5 text-amber-500" />;
    case NotificationType.paymentStatusChanged:
      return <CheckCircle className="h-5 w-5 text-green-500" />;
    case NotificationType.disputeCreated:
      return <AlertCircle className="h-5 w-5 text-red-500" />;
    case NotificationType.shopApproved:
      return <Store className="h-5 w-5 text-green-500" />;
    case NotificationType.shopRejected:
      return <XCircle className="h-5 w-5 text-red-500" />;
    default:
      return <Bell className="h-5 w-5 text-muted-foreground" />;
  }
}

function NotificationsContent() {
  const navigate = useNavigate();
  const { data: notifications = [], isLoading } = useGetNotifications();
  const markAsRead = useMarkNotificationAsRead();
  const markAllAsRead = useMarkAllNotificationsAsRead();
  const deleteNotification = useDeleteNotification();

  const sortedNotifications = [...notifications].sort((a, b) => {
    return Number(b.createdAt - a.createdAt);
  });

  const unreadCount = notifications.filter(n => !n.read).length;

  const handleNotificationClick = async (notification: typeof notifications[0]) => {
    // Mark as read
    if (!notification.read) {
      try {
        await markAsRead.mutateAsync(notification.id);
      } catch (error) {
        console.error('Failed to mark notification as read:', error);
      }
    }

    // Navigate to related content if available
    if (notification.relatedId) {
      const relatedId = notification.relatedId;
      
      if (
        notification.notificationType === NotificationType.orderPlaced ||
        notification.notificationType === NotificationType.orderStatusChanged ||
        notification.notificationType === NotificationType.paymentStatusChanged ||
        notification.notificationType === NotificationType.disputeCreated
      ) {
        navigate({ to: `/order/${relatedId}` });
      } else if (
        notification.notificationType === NotificationType.shopApproved ||
        notification.notificationType === NotificationType.shopRejected
      ) {
        navigate({ to: `/shop/${relatedId}` });
      }
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await markAllAsRead.mutateAsync();
      toast.success('All notifications marked as read');
    } catch (error) {
      toast.error('Failed to mark all as read');
    }
  };

  const handleDelete = async (notificationId: bigint, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await deleteNotification.mutateAsync(notificationId);
      toast.success('Notification deleted');
    } catch (error) {
      toast.error('Failed to delete notification');
    }
  };

  if (isLoading) {
    return (
      <div className="container max-w-4xl py-8">
        <Card>
          <CardHeader>
            <CardTitle>Notifications</CardTitle>
            <CardDescription>Loading your notifications...</CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  return (
    <div className="container max-w-4xl py-8">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Bell className="h-6 w-6" />
                Notifications
                {unreadCount > 0 && (
                  <Badge variant="default" className="ml-2">
                    {unreadCount} new
                  </Badge>
                )}
              </CardTitle>
              <CardDescription>
                Stay updated with your orders and shop activities
              </CardDescription>
            </div>
            {unreadCount > 0 && (
              <Button
                variant="outline"
                size="sm"
                onClick={handleMarkAllAsRead}
                disabled={markAllAsRead.isPending}
              >
                Mark all as read
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent>
          {sortedNotifications.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <Bell className="h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">No notifications yet</h3>
              <p className="text-sm text-muted-foreground">
                You'll see notifications here when there are updates to your orders or shops
              </p>
            </div>
          ) : (
            <ScrollArea className="h-[600px] pr-4">
              <div className="space-y-2">
                {sortedNotifications.map((notification, index) => (
                  <div key={notification.id.toString()}>
                    <div
                      className={`flex items-start gap-4 p-4 rounded-lg transition-colors cursor-pointer hover:bg-accent ${
                        !notification.read ? 'bg-accent/50' : ''
                      }`}
                      onClick={() => handleNotificationClick(notification)}
                    >
                      <div className="flex-shrink-0 mt-1">
                        {getNotificationIcon(notification.notificationType)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex-1">
                            <h4 className="font-semibold text-sm mb-1">
                              {notification.title}
                            </h4>
                            <p className="text-sm text-muted-foreground mb-2">
                              {notification.content}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {formatDistanceToNow(new Date(Number(notification.createdAt) / 1000000), {
                                addSuffix: true,
                              })}
                            </p>
                          </div>
                          <div className="flex items-center gap-2">
                            {!notification.read && (
                              <div className="h-2 w-2 rounded-full bg-primary flex-shrink-0" />
                            )}
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 flex-shrink-0"
                              onClick={(e) => handleDelete(notification.id, e)}
                              disabled={deleteNotification.isPending}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>
                    {index < sortedNotifications.length - 1 && <Separator className="my-2" />}
                  </div>
                ))}
              </div>
            </ScrollArea>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export default function NotificationsPage() {
  return (
    <RequireAuth>
      <NotificationsContent />
    </RequireAuth>
  );
}
