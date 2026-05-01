import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import { ArrowLeft, Package, CheckCircle, Gift, Bell, TrendingUp, MapPin, Calendar } from "lucide-react";
import { Button } from "../components/ui/button";
import { Card } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { auth, db } from "../../firebase";
import { onAuthStateChanged } from "firebase/auth";
import { collection, query, where, onSnapshot, orderBy, doc, updateDoc, writeBatch, getDoc } from "firebase/firestore";

interface NotificationData {
  id: string;
  type: string;
  title: string;
  description: string;
  timestamp: any;
  isRead: boolean;
  orderId?: string;
}

const formatTimeAgo = (timestamp: any) => {
  if (!timestamp) return 'Just now';
  const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
  const now = new Date();
  const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

  if (diffInSeconds < 60) return 'Just now';
  if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
  if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
  return `${Math.floor(diffInSeconds / 86400)}d ago`;
};

export default function Notifications() {
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState<NotificationData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, (user) => {
      if (!user) {
        setLoading(false);
        return;
      }

      const notificationsQuery = query(
        collection(db, "notifications"),
        where("userId", "==", user.uid),
        orderBy("timestamp", "desc")
      );

      const unsubscribeSnapshot = onSnapshot(notificationsQuery, (snapshot) => {
        const notifsData = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        })) as NotificationData[];
        setNotifications(notifsData);
        setLoading(false);
      });

      return () => unsubscribeSnapshot();
    });

    return () => unsubscribeAuth();
  }, []);

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case "delivery":
        return { icon: Package, color: "text-blue-600", bg: "bg-blue-100" };
      case "account":
        return { icon: CheckCircle, color: "text-green-600", bg: "bg-green-100" };
      case "promo":
        return { icon: Gift, color: "text-purple-600", bg: "bg-purple-100" };
      case "earning":
        return { icon: TrendingUp, color: "text-orange-600", bg: "bg-orange-100" };
      case "system":
        return { icon: Bell, color: "text-gray-600", bg: "bg-gray-100" };
      default:
        return { icon: Bell, color: "text-gray-600", bg: "bg-gray-100" };
    }
  };

  const handleNotificationClick = async (notification: NotificationData) => {
    if (!notification.isRead) {
    try {
        const notifRef = doc(db, "notifications", notification.id);
      await updateDoc(notifRef, { isRead: true });
    } catch (error) {
      console.error("Error marking notification as read:", error);
    }
    }

    // If it's a chat message or order related, navigate accordingly
    if (notification.type === "order" || notification.title.includes("Message")) {
      if (auth.currentUser) {
        const userDoc = await getDoc(doc(db, "users", auth.currentUser.uid));
        const role = userDoc.data()?.role;
        
        if (role === "courier") {
          navigate("/courier/orders", { state: { openChat: true } });
        } else if (notification.orderId) {
          navigate(`/customer/tracking/${notification.orderId}`, { state: { openChat: true } });
        }
      }
    }
  };

  const markAllAsRead = async () => {
    const unreadNotifs = notifications.filter((n: NotificationData) => !n.isRead);
    if (unreadNotifs.length === 0) return;

    try {
      const batch = writeBatch(db);
      unreadNotifs.forEach((notif: NotificationData) => {
        const notifRef = doc(db, "notifications", notif.id);
        batch.update(notifRef, { isRead: true });
      });
      await batch.commit();
    } catch (error) {
      console.error("Error marking all as read:", error);
    }
  };

  const unreadCount = notifications.filter((n: NotificationData) => !n.isRead).length;

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Header */}
      <div className="bg-white shadow-sm sticky top-0 z-10">
        <div className="p-4">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-3">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => navigate(-1)}
                className="rounded-full"
              >
                <ArrowLeft className="w-5 h-5" />
              </Button>
              <div>
                <h1 className="text-xl font-bold text-gray-900">Notifications</h1>
                {unreadCount > 0 && (
                  <p className="text-sm text-gray-500">{unreadCount} unread</p>
                )}
              </div>
            </div>
            {unreadCount > 0 && (
              <Button
                variant="ghost"
                size="sm"
                onClick={markAllAsRead}
                className="text-blue-600 hover:text-blue-700"
              >
                Mark all read
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Notifications List */}
      <div className="flex-1 p-4">
        {loading ? (
          <div className="flex justify-center items-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          </div>
        ) : notifications.length === 0 ? (
          <div className="text-center py-12">
            <Bell className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500">No notifications yet</p>
          </div>
        ) : (
          <div className="space-y-2">
            {notifications.map((notification: NotificationData) => {
              const iconData = getNotificationIcon(notification.type);
              const IconComponent = iconData.icon;

              return (
                <Card
                  key={notification.id}
                  className={`p-4 cursor-pointer transition-all hover:shadow-md ${
                    !notification.isRead ? "bg-blue-50 border-blue-200" : ""
                  }`}
            onClick={() => handleNotificationClick(notification)}
                >
                  <div className="flex gap-4">
                    <div className={`w-12 h-12 rounded-xl ${iconData.bg} flex items-center justify-center flex-shrink-0`}>
                      <IconComponent className={`w-6 h-6 ${iconData.color}`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2 mb-1">
                        <h3 className={`font-semibold ${!notification.isRead ? "text-gray-900" : "text-gray-700"}`}>
                          {notification.title}
                        </h3>
                        {!notification.isRead && (
                          <div className="w-2 h-2 rounded-full bg-blue-600 flex-shrink-0 mt-1.5" />
                        )}
                      </div>
                      <p className="text-sm text-gray-600 mb-2 line-clamp-2">
                        {notification.description}
                      </p>
                      <div className="flex items-center gap-2 text-xs text-gray-500">
                        <Calendar className="w-3 h-3" />
                    <span>{formatTimeAgo(notification.timestamp)}</span>
                      </div>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
