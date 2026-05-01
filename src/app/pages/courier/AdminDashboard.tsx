import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import { collection, query, where, onSnapshot, doc, updateDoc, orderBy, getDoc } from "firebase/firestore";
import { db, auth } from "../../../firebase";
import { CheckCircle, Package, User, Check } from "lucide-react";
import { Button } from "../../components/ui/button";

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [isCheckingAdmin, setIsCheckingAdmin] = useState(true);
  const [activeTab, setActiveTab] = useState<"orders" | "couriers">("orders");
  const [orders, setOrders] = useState<any[]>([]);
  const [pendingCouriers, setPendingCouriers] = useState<any[]>([]);

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged(async (user) => {
      if (!user) {
        navigate("/login");
        return;
      }
      try {
        const userDoc = await getDoc(doc(db, "users", user.uid));
        if (userDoc.exists() && userDoc.data().role === 'admin') {
          setIsCheckingAdmin(false); // User is an admin, allow access
        } else {
          navigate("/"); // Not an admin, redirect to home
        }
      } catch (error) {
        console.error("Error checking admin status:", error);
        navigate("/"); // Redirect on error
      }
    });
    return () => unsubscribe();
  }, [navigate]);

  useEffect(() => {
    const unsubs: any[] = [];

    // Fetch Orders
    const qOrders = query(collection(db, "orders"), orderBy("createdAt", "desc"));
    unsubs.push(onSnapshot(qOrders, (snap) => {
      setOrders(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    }));

    // Fetch Pending Couriers
    const qCouriers = query(collection(db, "users"), where("role", "==", "courier"), where("isApproved", "==", false));
    unsubs.push(onSnapshot(qCouriers, (snap) => {
      setPendingCouriers(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    }));

    return () => unsubs.forEach(unsub => unsub());
  }, []);

  const handleApprove = async (courierId: string) => {
    try {
      await updateDoc(doc(db, "users", courierId), { isApproved: true });
    } catch (error) {
      console.error("Error approving courier:", error);
    }
  };

  if (isCheckingAdmin) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6 md:p-10">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Admin Dashboard</h1>

      <div className="flex gap-4 mb-6">
        <Button variant={activeTab === "orders" ? "default" : "outline"} onClick={() => setActiveTab("orders")} className="rounded-xl h-12 px-6">
          <Package className="w-5 h-5 mr-2" /> Orders ({orders.length})
        </Button>
        <Button variant={activeTab === "couriers" ? "default" : "outline"} onClick={() => setActiveTab("couriers")} className="rounded-xl h-12 px-6">
          <User className="w-5 h-5 mr-2" /> Pending Couriers ({pendingCouriers.length})
        </Button>
      </div>

      {activeTab === "orders" ? (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[600px]">
            <thead>
              <tr className="bg-gray-100 text-gray-600 text-sm uppercase">
                <th className="p-4 font-semibold">Order ID</th>
                <th className="p-4 font-semibold">Status</th>
                <th className="p-4 font-semibold">Price</th>
                <th className="p-4 font-semibold">Weight</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {orders.map(order => (
                <tr key={order.id} className="hover:bg-gray-50 transition-colors">
                  <td className="p-4 font-mono text-sm text-gray-900">#{order.id.slice(0, 8).toUpperCase()}</td>
                  <td className="p-4">
                    <span className={`px-3 py-1 text-xs font-bold rounded-full uppercase ${order.status === 'delivered' ? 'bg-gray-100 text-gray-600' : 'bg-blue-100 text-blue-700'}`}>
                      {order.status}
                    </span>
                  </td>
                  <td className="p-4 text-sm text-gray-900 font-medium">{order.price} EGP</td>
                  <td className="p-4 text-sm text-gray-600 font-medium">{order.weight ? `${order.weight} kg` : "-"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {pendingCouriers.map(courier => (
            <div key={courier.id} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200 flex flex-col items-center text-center">
              <div className="w-20 h-20 bg-orange-100 text-orange-600 rounded-full flex items-center justify-center mb-4 text-2xl font-bold uppercase shadow-inner">
                {courier.name?.substring(0, 2) || "C"}
              </div>
              <h3 className="font-bold text-lg text-gray-900">{courier.name || "Unknown Courier"}</h3>
              <p className="text-gray-500 text-sm mb-6">{courier.phone || "No phone provided"}</p>
              <Button onClick={() => handleApprove(courier.id)} className="w-full bg-green-600 hover:bg-green-700 rounded-xl gap-2 h-12">
                <Check className="w-5 h-5" /> Approve Courier
              </Button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}