import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import { Menu, Bell, MapPin, Package, User, X as CloseIcon, Wallet, Clock, Navigation } from "lucide-react";
import { Button } from "../../components/ui/button";
import { auth, db } from "../../../firebase";
import { collection, query, where, onSnapshot, doc, updateDoc } from "firebase/firestore";
import { sendNotification } from "../../../utils/notificationService";
import { requestFCMToken } from "../../../utils/fcm";

export default function CourierDashboard() {
  const navigate = useNavigate();
  const [isOnline, setIsOnline] = useState(true);
  const [pendingOrders, setPendingOrders] = useState<any[]>([]);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  // 📡 سحب الأوردرات الجديدة (Pending) بشكل لحظي
  useEffect(() => {
    if (!isOnline) {
      setPendingOrders([]); // لو أوفلاين، امسح الأوردرات من الشاشة
      return;
    }

    const q = query(collection(db, "orders"), where("status", "==", "pending"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const orders = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setPendingOrders(orders);
    });

    return () => unsubscribe();
  }, [isOnline]);

  // 🔔 سحب عدد الإشعارات غير المقروءة
  useEffect(() => {
    let unsubscribeNotifications: () => void;
    const unsubscribeAuth = auth.onAuthStateChanged((user) => {
      if (user) {
        requestFCMToken();
        const q = query(
          collection(db, "notifications"),
          where("userId", "==", user.uid),
          where("isRead", "==", false)
        );
        unsubscribeNotifications = onSnapshot(q, (snapshot) => {
          setUnreadCount(snapshot.docs.length);
        });
      } else {
        setUnreadCount(0);
        if (unsubscribeNotifications) unsubscribeNotifications();
      }
    });
    return () => {
      unsubscribeAuth();
      if (unsubscribeNotifications) unsubscribeNotifications();
    };
  }, []);

  // ✅ الموافقة على الأوردر
  const handleAcceptOrder = async (orderId: string) => {
    if (!auth.currentUser) return;
    try {
      const orderRef = doc(db, "orders", orderId);
      await updateDoc(orderRef, {
        status: "accepted",
        courierId: auth.currentUser.uid // بنسجل إن الطيار ده هو اللي استلم الأوردر
      });

      const order = pendingOrders.find(o => o.id === orderId);
      if (order?.customerId) {
        await sendNotification(
          order.customerId,
          "أوردرك اتقبل! 🛵",
          "الطيار وافق على طلبك وفي الطريق ليك.",
          "order_update"
        );
      }

      // بعد القبول، نوديه لصفحة أوردراته
      navigate("/courier/orders");
    } catch (error) {
      console.error("Error accepting order:", error);
    }
  };

  return (
    <div className="h-screen flex flex-col bg-white overflow-hidden relative">
      
      {/* 🔴 القائمة الجانبية (Drawer) 🔴 */}
      {isMenuOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 transition-opacity"
          onClick={() => setIsMenuOpen(false)}
        />
      )}
      <div className={`fixed top-0 left-0 h-full w-3/4 max-w-sm bg-white shadow-2xl z-50 transform transition-transform duration-300 ease-in-out ${isMenuOpen ? "translate-x-0" : "-translate-x-full"}`}>
        <div className="p-4 flex justify-between items-center border-b bg-orange-50">
          <h2 className="font-bold text-xl text-orange-600">Courier Portal</h2>
          <Button variant="ghost" size="icon" onClick={() => setIsMenuOpen(false)}>
            <CloseIcon className="w-5 h-5 text-gray-500" />
          </Button>
        </div>
        <div className="p-4 space-y-2">
          <Button variant="ghost" className="w-full justify-start gap-3 h-12" onClick={() => { setIsMenuOpen(false); navigate("/courier"); }}>
            <MapPin className="w-5 h-5 text-orange-600" /> Dashboard
          </Button>
          <Button variant="ghost" className="w-full justify-start gap-3 h-12" onClick={() => { setIsMenuOpen(false); navigate("/courier/orders"); }}>
            <Package className="w-5 h-5 text-orange-600" /> My Deliveries
          </Button>
          <Button variant="ghost" className="w-full justify-start gap-3 h-12" onClick={() => { setIsMenuOpen(false); navigate("/profile"); }}>
            <User className="w-5 h-5 text-orange-600" /> Profile Settings
          </Button>
        </div>
      </div>

      {/* Header */}
      <div className="flex-shrink-0 bg-white shadow-sm z-10 relative">
        <div className="flex items-center justify-between p-4">
          <div className="flex items-center gap-3">
            
            <Button 
              variant="outline" 
              size="sm" 
              className="text-green-600 border-green-200 hover:bg-green-50 flex items-center gap-1 rounded-full px-3"
              onClick={() => navigate("/courier/earnings")}
            >
              <Wallet className="w-4 h-4" />
              <span className="hidden sm:inline font-bold text-xs">Earnings</span>
            </Button>
            <Button variant="ghost" size="icon" className="rounded-full" onClick={() => setIsMenuOpen(true)}>
              <Menu className="w-6 h-6 text-gray-700" />
            </Button>
            <div>
              <h1 className="font-bold text-lg text-orange-600">PedalExpress</h1>
              <p className="text-xs text-gray-500 font-medium">Courier Mode</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            
            {/* 🟢 Toggle Online/Offline */}
            <div 
              className={`w-14 h-7 flex items-center rounded-full p-1 cursor-pointer transition-colors ${isOnline ? 'bg-green-500' : 'bg-gray-300'}`}
              onClick={() => setIsOnline(!isOnline)}
            >
              <div className={`bg-white w-5 h-5 rounded-full shadow-md transform transition-transform ${isOnline ? 'translate-x-7' : 'translate-x-0'}`} />
            </div>
            
            <Button variant="ghost" size="icon" onClick={() => navigate("/notifications")} className="rounded-full relative">
              <Bell className="w-5 h-5 text-gray-600" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 flex items-center justify-center w-5 h-5 bg-red-500 text-white text-[10px] font-bold rounded-full shadow-sm">
                  {unreadCount > 99 ? "99+" : unreadCount}
                </span>
              )}
            </Button>
          </div>
        </div>
      </div>

      {/* 🌍 Main Content Area */}
      <div className="flex-1 bg-gray-50 overflow-y-auto p-4 relative z-0">
        {!isOnline ? (
          <div className="h-full flex flex-col items-center justify-center text-center space-y-4">
            <div className="w-20 h-20 bg-gray-200 rounded-full flex items-center justify-center">
              <Clock className="w-10 h-10 text-gray-400" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-900">You are offline</h2>
              <p className="text-gray-500 max-w-[250px] mx-auto mt-2">Go online to start receiving delivery requests.</p>
            </div>
            <Button onClick={() => setIsOnline(true)} className="bg-green-600 hover:bg-green-700 rounded-xl px-8 h-12 mt-4">
              Go Online Now
            </Button>
          </div>
        ) : (
          <div className="space-y-4 pb-20">
            <div className="flex justify-between items-center bg-orange-100 text-orange-800 px-4 py-3 rounded-xl mb-6">
              <span className="font-semibold">Searching for requests...</span>
              <span className="flex h-3 w-3 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-orange-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-orange-500"></span>
              </span>
            </div>

            <div className="flex justify-between items-end mb-2 px-1">
              <h2 className="font-bold text-lg text-gray-900">Delivery Requests</h2>
              <span className="text-sm font-semibold text-orange-600">
                {pendingOrders.length} nearby
              </span>
            </div>

          {pendingOrders.length === 0 ? (
            <div className="text-center text-gray-400 py-12 flex flex-col items-center gap-3 bg-white rounded-2xl border border-gray-100 shadow-sm">
              <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center">
                <Package className="w-8 h-8 text-gray-300" />
              </div>
              <p>No new orders yet. We'll notify you!</p>
            </div>
          ) : (
            <div className="space-y-3">
            {pendingOrders.map(order => (
              <div key={order.id} className="p-5 rounded-2xl border border-orange-100 bg-white shadow-sm hover:shadow-md transition-shadow">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <span className="text-[10px] font-bold text-orange-600 bg-orange-50 border border-orange-100 px-2 py-1 rounded-md uppercase tracking-wider">
                      {order.itemType || order.packageSize || 'Delivery'}
                    </span>
                    <h3 className="font-bold text-gray-900 mt-3 flex items-start gap-2">
                      <MapPin className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                      {order.pickupAddress || 'Customer Location'}
                    </h3>
                    <p className="text-sm text-gray-600 mt-2 flex items-start gap-2">
                      <MapPin className="w-4 h-4 text-red-600 mt-0.5 flex-shrink-0" />
                      {order.dropoffAddress || order.deliveryAddress || 'Destination'}
                    </p>
                  </div>
                  <div className="text-right flex-shrink-0 ml-4">
                    <p className="font-bold text-xl text-green-600">{order.price ? `${order.price} EGP` : '40 EGP'}</p>
                    <p className="text-xs text-gray-400 font-medium mt-1">~ 2.5 km</p>
                  </div>
                </div>
                <div className="bg-gray-50 p-3 rounded-xl mb-4">
                  <p className="text-xs text-gray-500 font-semibold mb-1">Order Details:</p>
                  <p className="text-sm text-gray-800">{order.orderDetails || "Standard delivery package."}</p>
                </div>
                <Button 
                  className="w-full bg-gray-900 hover:bg-black text-white h-12 rounded-xl text-md font-semibold shadow-lg transition-transform active:scale-[0.98]"
                  onClick={() => handleAcceptOrder(order.id)}
                >
                  Accept Order
                </Button>
              </div>
            ))}
            </div>
          )}
          </div>
        )}
      </div>
    </div>
  );
}