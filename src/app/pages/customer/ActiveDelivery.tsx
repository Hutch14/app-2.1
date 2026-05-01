import { useState, useEffect } from "react";
import { useNavigate, useParams, useLocation } from "react-router";
import { ArrowLeft, Phone, MessageSquare, Copy, Check, Package, Truck, MapPin } from "lucide-react";
import { Button } from "../../components/ui/button";
import { Card } from "../../components/ui/card";
import { Badge } from "../../components/ui/badge";
import { Separator } from "../../components/ui/separator";
import { motion } from "motion/react";
import { doc, getDoc, onSnapshot, updateDoc } from "firebase/firestore";
import { auth, db } from "../../../firebase";
import { toast } from "sonner";
import ChatBox from "../../components/ChatBox";

export default function ActiveDelivery() {
  const navigate = useNavigate();
  const { orderId } = useParams();
  const location = useLocation();
  
  const [order, setOrder] = useState<any>(null);
  const [courier, setCourier] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [etaText, setEtaText] = useState("Calculating ETA...");
  const [etaTimeText, setEtaTimeText] = useState("");

  useEffect(() => {
    if (location.state?.openChat) {
      setIsChatOpen(true);
      // Clear the state so it doesn't reopen on refresh
      navigate(location.pathname, { replace: true, state: {} });
    }
  }, [location.state, navigate, location.pathname]);

  useEffect(() => {
    if (!orderId) {
      setLoading(false);
      return;
    }

    const orderRef = doc(db, "orders", orderId);
    const unsubscribe = onSnapshot(orderRef, async (orderSnap) => {
      if (orderSnap.exists()) {
        const orderData = orderSnap.data();
        setOrder(orderData);
        
        if (orderData.courierId) {
          const courierRef = doc(db, "users", orderData.courierId);
          const courierSnap = await getDoc(courierRef);
          if (courierSnap.exists()) {
            setCourier(courierSnap.data());
          }
        }
      }
      setLoading(false);
    }, (error) => {
      console.error("Error fetching data:", error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [orderId]);

  useEffect(() => {
    if (order?.status === "delivered") {
      navigate("/rating", { state: { orderId, courierId: order.courierId } });
    }
  }, [order, navigate, orderId]);

  useEffect(() => {
    if (!order || !orderId || order.status === "delivered") return;
    
    // Prevent re-calculating if we already calculated the ETA for this specific status
    if (order.etaCalculatedForStatus === order.status) return;

    const updateETA = async () => {
      const calculateRealETA = async (origin: string, destination: string, fallbackDistanceKm: number): Promise<number> => {
        const API_KEY = "YOUR_GOOGLE_MAPS_API_KEY";
        try {
          if (API_KEY === "YOUR_GOOGLE_MAPS_API_KEY") throw new Error("API key not set");
          
          const response = await fetch(`https://maps.googleapis.com/maps/api/distancematrix/json?origins=${encodeURIComponent(origin)}&destinations=${encodeURIComponent(destination)}&key=${API_KEY}`);
          const data = await response.json();
          
          if (data.status === "OK" && data.rows[0]?.elements[0]?.status === "OK") {
            const durationSeconds = data.rows[0].elements[0].duration.value;
            return Math.ceil(durationSeconds / 60); // Convert to minutes
          }
        } catch (error) {
          console.warn("Using fallback ETA calculation.", error);
        }
        return (fallbackDistanceKm * 3) + 10;
      };

      let totalMinutes = 0;
      const fallbackDistance = order.distance || 5;
      const pickup = order.pickupAddress || "Cairo, Egypt";
      const dropoff = order.dropoffAddress || order.deliveryAddress || "Giza, Egypt";
      const courierLoc = courier?.address || courier?.city || pickup;

      if (order.status === "accepted") {
        const time1 = await calculateRealETA(courierLoc, pickup, fallbackDistance / 2);
        const time2 = await calculateRealETA(pickup, dropoff, fallbackDistance);
        totalMinutes = time1 + time2;
      } else if (order.status === "picked-up" || order.status === "in-transit") {
        totalMinutes = await calculateRealETA(courierLoc, dropoff, fallbackDistance);
      } else {
        totalMinutes = await calculateRealETA(pickup, dropoff, fallbackDistance);
      }

      const estimatedArrival = new Date(Date.now() + totalMinutes * 60000).toISOString();
      await updateDoc(doc(db, "orders", orderId), { estimatedTime: estimatedArrival, etaCalculatedForStatus: order.status });
    };

    updateETA();
  }, [order, orderId, courier]);

  useEffect(() => {
    const estTime = order?.estimatedTime || order?.estimatedDeliveryTime;
    if (!estTime) {
      setEtaText("Calculating ETA...");
      setEtaTimeText("");
      return;
    }

    const estimatedArrival = estTime.toDate ? estTime.toDate() : new Date(estTime);
    if (isNaN(estimatedArrival.getTime())) return;

    setEtaTimeText(estimatedArrival.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }));

    const updateCountdown = () => {
      const remaining = Math.round((estimatedArrival.getTime() - Date.now()) / 60000);
      if (remaining <= 0) {
        setEtaText("Arriving now");
      } else {
        setEtaText(`${remaining} min`);
      }
    };

    updateCountdown();
    const intervalId = setInterval(updateCountdown, 10000); // Check every 10 seconds for a smooth UI update

    return () => clearInterval(intervalId);
  }, [order?.estimatedTime, order?.estimatedDeliveryTime]);

  const handleCopyCode = async () => {
    const pin = order?.deliveryPin || order?.verificationCode || "";
    try {
      await navigator.clipboard.writeText(pin);
      setCopied(true);
      toast("Copied!");
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Copy failed:', err);
    }
  };

  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center bg-white">
        <p className="text-gray-500">Loading delivery details...</p>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="h-screen flex flex-col items-center justify-center bg-white">
        <p className="text-gray-500 mb-4">Order not found</p>
        <Button onClick={() => navigate("/customer")}>Back to Dashboard</Button>
      </div>
    );
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending": return "bg-yellow-100 text-yellow-800";
      case "accepted": return "bg-blue-100 text-blue-800";
      case "picked-up": return "bg-purple-100 text-purple-800";
      case "in-transit": return "bg-green-100 text-green-800";
      case "delivered": return "bg-gray-100 text-gray-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case "pending": return "Finding Courier...";
      case "accepted": return "Courier on the way";
      case "picked-up": return "Package Picked Up";
      case "in-transit": return "In Transit";
      case "delivered": return "Delivered";
      default: return status || "Unknown";
    }
  };

  const pickupAddress = order.pickupAddress || "N/A";
  const dropoffAddress = order.dropoffAddress || order.deliveryAddress || "N/A";
  
  const courierName = courier?.name || courier?.fullName || "Assigned Courier";
  const courierRating = courier?.rating || "5.0";
  const courierDeliveries = courier?.deliveriesCount || courier?.totalDeliveries || 0;

  const deliveryPin = order.deliveryPin || order.verificationCode || "N/A";

  const itemType = order.itemType || "N/A";
  const price = order.price || "0";

  const hasUnreadMessages = order.hasUnreadMessage && order.lastMessageSenderId !== auth.currentUser?.uid;

  return (
    <div className="h-screen flex flex-col bg-white">
      {/* Header */}
      <div className="flex-shrink-0 bg-white shadow-sm z-10 p-4">
        <div className="flex items-center justify-between mb-3">
          <Button variant="ghost" size="icon" onClick={() => navigate("/customer")} className="rounded-full">
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <Badge className={`${getStatusColor(order.status)} border-0 px-3 py-1`}>
            {getStatusText(order.status)}
          </Badge>
          <div className="w-10" /> {/* Spacer for alignment */}
        </div>

        {/* ETA */}
        <div className="text-center">
          <p className="text-sm text-gray-600 mb-1">Estimated Arrival</p>
          <p className="text-3xl font-bold text-gray-900">{etaText}</p>
          {etaTimeText && <p className="text-xs text-gray-500 mt-1">{etaTimeText}</p>}
        </div>
      </div>

      {/* Visual Status Area */}
      <div className="flex-1 bg-gray-50 flex flex-col items-center justify-center p-6 relative z-0">
        <div className="w-48 h-48 bg-blue-100 rounded-full flex items-center justify-center relative shadow-inner mb-8">
          <motion.div
            animate={{ scale: [1, 1.05, 1] }}
            transition={{ repeat: Infinity, duration: 2 }}
            className="w-36 h-36 bg-blue-600 rounded-full flex items-center justify-center shadow-2xl shadow-blue-400/50 text-white"
          >
            {order.status === "pending" && <Package className="w-16 h-16" />}
            {order.status === "accepted" && <Truck className="w-16 h-16" />}
            {order.status === "picked-up" && <MapPin className="w-16 h-16" />}
            {order.status === "in-transit" && <Truck className="w-16 h-16" />}
            {order.status === "delivered" && <Check className="w-16 h-16" />}
          </motion.div>
        </div>
        <div className="text-center space-y-2 max-w-xs">
          <h2 className="text-2xl font-bold text-gray-900">{getStatusText(order.status)}</h2>
          <p className="text-gray-500 text-sm">
            {order.status === "pending" ? "Waiting for a courier to accept your request." : 
             order.status === "delivered" ? "Your package has arrived safely." :
             "Your delivery is active and being processed."}
          </p>
        </div>
      </div>

      {/* Bottom Sheet */}
      <motion.div
        initial={{ y: 100 }}
        animate={{ y: 0 }}
        className="bg-white rounded-t-3xl shadow-2xl p-6 space-y-4 max-h-[45vh] overflow-auto"
      >
        {/* Courier Info */}
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center text-white text-xl font-bold uppercase">
            {courierName.substring(0, 2)}
          </div>
          <div className="flex-1">
            <h3 className="font-semibold text-lg text-gray-900">{courierName}</h3>
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <span>⭐ {courierRating}</span>
              <span>•</span>
              <span>{courierDeliveries} deliveries</span>
            </div>
          </div>
          <div className="flex gap-2">
            <a href={`tel:${courier?.phone || ""}`}>
              <Button size="icon" variant="outline" className="rounded-full w-12 h-12" type="button">
                <Phone className="w-5 h-5 text-blue-600" />
              </Button>
            </a>
            <div className="relative">
              <Button size="icon" variant="outline" className="rounded-full w-12 h-12" onClick={() => setIsChatOpen(true)}>
                <MessageSquare className="w-5 h-5 text-blue-600" />
              </Button>
              {hasUnreadMessages && <span className="absolute top-0 right-0 w-3.5 h-3.5 bg-red-500 rounded-full border-2 border-white shadow-sm"></span>}
            </div>
          </div>
        </div>

        <Separator />

        {/* Delivery Details */}
        <div className="space-y-3">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0">
              <div className="w-3 h-3 rounded-full bg-green-600" />
            </div>
            <div className="flex-1 pt-2">
              <p className="text-xs text-gray-500 mb-1">Pickup</p>
              <p className="text-sm font-medium text-gray-900">{pickupAddress}</p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center flex-shrink-0">
              <div className="w-3 h-3 rounded-full bg-red-600" />
            </div>
            <div className="flex-1 pt-2">
              <p className="text-xs text-gray-500 mb-1">Delivery</p>
              <p className="text-sm font-medium text-gray-900">{dropoffAddress}</p>
            </div>
          </div>
        </div>

        <Separator />

        {/* Verification Code */}
        <Card className="bg-blue-50 border-blue-200 p-4">
          <p className="text-xs text-gray-600 mb-2 text-center">Delivery Verification Code</p>
          <div className="flex items-center justify-center gap-3">
            <p className="text-3xl font-bold text-blue-600 tracking-widest">{deliveryPin}</p>
            <Button
              variant="ghost"
              size="icon"
              onClick={handleCopyCode}
              className="rounded-full"
            >
              {copied ? (
                <Check className="w-5 h-5 text-green-600" />
              ) : (
                <Copy className="w-5 h-5 text-blue-600" />
              )}
            </Button>
          </div>
          <p className="text-xs text-gray-600 mt-2 text-center">Share this code with your courier to complete delivery</p>
        </Card>

        {/* Order Details */}
        <div className="bg-gray-50 rounded-lg p-3 space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">Item Type</span>
            <span className="font-medium text-gray-900 capitalize">{typeof itemType === 'string' ? itemType.replace("-", " ") : itemType}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">Weight</span>
            <span className="font-medium text-gray-900">{order.weight ? `${order.weight} kg` : "N/A"}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">Total Price</span>
            <span className="font-medium text-gray-900">{price} {price !== "0" && price !== "N/A" ? "EGP" : ""}</span>
          </div>
        </div>
      </motion.div>

      {isChatOpen && orderId && (
        <ChatBox
          orderId={orderId}
          currentUserId={auth.currentUser?.uid || ""}
          isDelivered={order?.status === "delivered"}
          recipientId={order?.courierId}
          onClose={() => setIsChatOpen(false)}
        />
      )}
    </div>
  );
}
