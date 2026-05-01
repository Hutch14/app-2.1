import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import { ArrowLeft, TrendingUp, Download, Package } from "lucide-react";
import { Button } from "../../components/ui/button";
import { Card } from "../../components/ui/card";
import { auth, db } from "../../../firebase";
import { collection, query, where, onSnapshot } from "firebase/firestore";
import { onAuthStateChanged } from "firebase/auth";

const PROFIT_PER_DELIVERY = 25; // Fixed profit in EGP

// 👇 1. ضفنا الـ Interface ده عشان الـ TypeScript يتعرف على الداتا وميطلعش إيرورز
interface EarningsOrder {
  id: string;
  createdAt?: any;
  [key: string]: any;
}

export default function MyEarnings() {
  const navigate = useNavigate();
  // 👇 2. استخدمنا الـ Interface هنا بدل any
  const [completedOrders, setCompletedOrders] = useState<EarningsOrder[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let unsubscribeSnapshot: () => void;

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        setLoading(false);
        if (unsubscribeSnapshot) unsubscribeSnapshot();
        return;
      }
      
      const q = query(
        collection(db, "orders"),
        where("courierId", "==", user.uid),
        where("status", "==", "delivered") 
      );
        
      unsubscribeSnapshot = onSnapshot(q, (snapshot) => {
        const orders = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as EarningsOrder));
        
        orders.sort((a, b) => {
          const timeA = a.createdAt?.toDate ? a.createdAt.toDate().getTime() : new Date(a.createdAt || 0).getTime();
          const timeB = b.createdAt?.toDate ? b.createdAt.toDate().getTime() : new Date(b.createdAt || 0).getTime();
          return timeB - timeA;
        });
        setCompletedOrders(orders);
        setLoading(false);
      }, (error) => {
        console.error("Error fetching earnings:", error);
        setLoading(false);
      });
    });

    return () => {
      unsubscribe();
      if (unsubscribeSnapshot) unsubscribeSnapshot();
    };
  }, []);

  const totalEarnings = completedOrders.length * PROFIT_PER_DELIVERY;

  const formatDate = (dateVal: any) => {
    if (!dateVal) return "N/A";
    const date = dateVal.toDate ? dateVal.toDate() : new Date(dateVal);
    return date.toLocaleString("en-US", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <div className="bg-gradient-to-br from-blue-600 to-blue-700 text-white">
        <div className="p-4">
          <div className="flex items-center gap-3 mb-6">
            <Button variant="ghost" size="icon" onClick={() => navigate("/courier")} className="rounded-full text-white hover:bg-white/20">
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <h1 className="text-xl font-bold">My Earnings</h1>
          </div>

          <Card className="bg-white/10 backdrop-blur-sm border-white/20 p-6 mb-4">
            <div className="text-center mb-4">
              <p className="text-sm text-blue-100 mb-2">Fixed Profit Per Delivery</p>
              <p className="text-5xl font-bold">{PROFIT_PER_DELIVERY} EGP</p>
            </div>
            <Button className="w-full bg-white/20 text-white hover:bg-white/30 rounded-xl h-10 font-semibold">
              <Download className="w-4 h-4 mr-2" /> Download Statement
            </Button>
          </Card>

          <div className="grid grid-cols-2 gap-3">
            <Card className="bg-white/10 backdrop-blur-sm border-white/20 p-4">
              <Package className="w-8 h-8 mb-2" />
              <p className="text-2xl font-bold">{completedOrders.length}</p>
              <p className="text-sm text-blue-100">Total Deliveries</p>
            </Card>
            <Card className="bg-white/10 backdrop-blur-sm border-white/20 p-4">
              <TrendingUp className="w-8 h-8 mb-2" />
              <p className="text-2xl font-bold">{totalEarnings} EGP</p>
              <p className="text-sm text-blue-100">Total Earned</p>
            </Card>
          </div>
        </div>
      </div>

      <div className="p-4">
        <div>
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold text-gray-900">Recent Deliveries</h3>
          </div>

          <Card className="divide-y">
            {loading ? (
              <p className="p-4 text-center text-gray-500">Loading earnings...</p>
            ) : completedOrders.length === 0 ? (
              <p className="p-4 text-center text-gray-500">No completed deliveries yet.</p>
            ) : (
              completedOrders.map((order) => (
                <div key={order.id} className="p-4 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full flex items-center justify-center bg-green-100">
                      <Package className="w-5 h-5 text-green-600" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">Delivery completed</p>
                      <p className="text-xs text-gray-500">
                        {formatDate(order.createdAt)} • {order.id.slice(0, 8)}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-green-600">+{PROFIT_PER_DELIVERY} EGP</p>
                    <p className="text-xs text-gray-500">Your Profit</p>
                  </div>
                </div>
              ))
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}