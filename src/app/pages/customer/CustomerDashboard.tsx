import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import { Menu, Bell, User, Home, Package, X, Bike, FileText } from "lucide-react";
import { Button } from "../../components/ui/button";
import { auth, db } from "../../../firebase";
import { collection, query, where, onSnapshot } from "firebase/firestore";
import { requestFCMToken } from "../../../utils/fcm";

export default function CustomerDashboard() {
  const navigate = useNavigate();
  const [couriers, setCouriers] = useState<any[]>([]);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [orderDetails, setOrderDetails] = useState("");

  useEffect(() => {
    const q = query(collection(db, "users"), where("role", "==", "courier"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const couriersList = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setCouriers(couriersList);
    });
    return () => unsubscribe();
  }, []);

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

  return (
    <div className="h-screen flex flex-col bg-white overflow-hidden relative">
      
      {/* 🔴 بداية القائمة الجانبية (Drawer) 🔴 */}
      {isMenuOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 transition-opacity"
          onClick={() => setIsMenuOpen(false)}
        />
      )}

      <div className={`fixed top-0 left-0 h-full w-3/4 max-w-sm bg-white shadow-2xl z-50 transform transition-transform duration-300 ease-in-out ${isMenuOpen ? "translate-x-0" : "-translate-x-full"}`}>
        <div className="p-4 flex justify-between items-center border-b bg-blue-50">
          <h2 className="font-bold text-xl text-blue-600">PedalExpress</h2>
          <Button variant="ghost" size="icon" onClick={() => setIsMenuOpen(false)}>
            <X className="w-5 h-5 text-gray-500" />
          </Button>
        </div>
        <div className="p-4 space-y-2">
          <Button variant="ghost" className="w-full justify-start gap-3 h-12" onClick={() => { setIsMenuOpen(false); navigate("/customer"); }}>
            <Home className="w-5 h-5 text-blue-600" /> Home
          </Button>
          <Button variant="ghost" className="w-full justify-start gap-3 h-12" onClick={() => { setIsMenuOpen(false); navigate("/customer/orders"); }}>
            <Package className="w-5 h-5 text-blue-600" /> My Orders
          </Button>
          <Button variant="ghost" className="w-full justify-start gap-3 h-12" onClick={() => { setIsMenuOpen(false); navigate("/profile"); }}>
            <User className="w-5 h-5 text-blue-600" /> Profile Settings
          </Button>
        </div>
      </div>
      {/* 🔴 نهاية القائمة الجانبية 🔴 */}

      {/* Header */}
      <div className="flex-shrink-0 bg-white shadow-sm z-10 relative">
        <div className="flex items-center justify-between p-4">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" className="rounded-full" onClick={() => setIsMenuOpen(true)}>
              <Menu className="w-6 h-6 text-gray-700" />
            </Button>
            <div>
              <h1 className="font-bold text-lg text-blue-600">PedalExpress</h1>
            </div>
          </div>
          <div className="flex items-center gap-2">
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

      {/* Main Content Area */}
      <div className="flex-1 overflow-y-auto bg-gray-50 p-4 space-y-6 pb-24">
        <div className="bg-blue-600 rounded-3xl p-6 text-white shadow-lg shadow-blue-200">
          <h2 className="text-2xl font-bold mb-2">What can we deliver for you?</h2>
          <p className="text-blue-100 text-sm">Food, groceries, documents, or anything else.</p>
        </div>

        <div className="space-y-3">
          <label className="text-sm font-semibold text-gray-700 px-1 flex items-center gap-2">
            <FileText className="w-4 h-4 text-blue-600" />
            Order Details
          </label>
          <textarea
            value={orderDetails}
            onChange={(e) => setOrderDetails(e.target.value)}
            placeholder="e.g., 2 Iced Coffees from Starbucks, 1 large pizza from Domino's..."
            className="w-full h-40 p-4 bg-white border-2 border-gray-100 rounded-2xl focus:border-blue-600 focus:ring-4 focus:ring-blue-600/10 outline-none resize-none transition-all shadow-sm"
          />
        </div>

        <div className="flex items-center justify-between bg-white p-4 rounded-2xl shadow-sm border border-gray-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
              <Bike className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <p className="font-semibold text-gray-900">Available Couriers</p>
              <p className="text-xs text-gray-500">{couriers.length} couriers online</p>
            </div>
          </div>
          <span className="flex h-3 w-3 relative">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
          </span>
        </div>
      </div>

      {/* Bottom Action Bar */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t p-4 shadow-[0_-10px_40px_rgba(0,0,0,0.1)] z-20">
        <Button 
          onClick={() => navigate("/customer/order", { state: { orderDetails } })} 
          disabled={!orderDetails.trim()}
          className="w-full h-14 bg-blue-600 hover:bg-blue-700 text-lg font-bold rounded-xl shadow-lg shadow-blue-200 disabled:bg-gray-300 disabled:shadow-none transition-all"
        >
          Continue Request
        </Button>
      </div>
    </div>
  );
}