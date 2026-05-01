import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router";
import { ArrowLeft, Phone, Navigation, CheckCircle, MapPin, Package, MessageSquare } from "lucide-react";
import { Button } from "../../components/ui/button";
import { Card } from "../../components/ui/card";
import { Badge } from "../../components/ui/badge";
import { Separator } from "../../components/ui/separator";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "../../components/ui/input-otp";
import { motion } from "motion/react";
import { sendNotification } from "../../../utils/notificationService";
import { auth, db } from "../../../firebase";
import { doc, onSnapshot, updateDoc, query, collection, where, getDoc, increment } from "firebase/firestore";
import ChatBox from "../../components/ChatBox";

interface OrderData {
  id: string;
  status?: string;
  [key: string]: any;
}

export default function CourierOrderExecution() {
  const navigate = useNavigate();
  const location = useLocation();
  const [currentStep, setCurrentStep] = useState<"going-to-pickup" | "at-pickup" | "going-to-delivery" | "at-delivery">("going-to-pickup");
  const [otpValue, setOtpValue] = useState("");
  const [order, setOrder] = useState<OrderData | null>(null);
  const [customer, setCustomer] = useState<any>(null);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (location.state?.openChat) {
      setIsChatOpen(true);
      // Clear the state so it doesn't reopen on refresh
      navigate(location.pathname, { replace: true, state: {} });
    }
  }, [location.state, navigate, location.pathname]);

  useEffect(() => {
    let unsubscribeOrder: () => void;
    const unsubscribeAuth = auth.onAuthStateChanged(user => {
      if (user) {
        const q = query(
          collection(db, "orders"),
          where("courierId", "==", user.uid)
        );

        unsubscribeOrder = onSnapshot(q, (snapshot) => {
          const activeDoc = snapshot.docs.find(doc => {
            const status = doc.data().status;
            return status === "accepted" || status === "picked up";
          });

          if (!activeDoc) {
            setOrder(null);
            setCustomer(null);
            setLoading(false);
          } else {
            const activeOrder = { id: activeDoc.id, ...activeDoc.data() } as OrderData;
            setOrder(activeOrder);
            
            if (activeOrder.status === 'accepted') {
              setCurrentStep('going-to-pickup');
            } else if (activeOrder.status === 'picked up') {
              setCurrentStep('going-to-delivery');
            }

            if (activeOrder.customerId) {
              getDoc(doc(db, "users", activeOrder.customerId)).then((custSnap) => {
                if (custSnap.exists()) {
                  setCustomer(custSnap.data());
                }
              });
            }
            
            setLoading(false);
          }
        }, (error) => {
          console.error("Error fetching active order:", error);
          setLoading(false);
        });
      } else {
        setOrder(null);
        setCustomer(null);
        setLoading(false);
      }
    });

    return () => {
      unsubscribeAuth();
      if (unsubscribeOrder) unsubscribeOrder();
    };
  }, []);

  const handlePickup = async () => {
    if (!order) return;
    try {
      await updateDoc(doc(db, "orders", order.id), { status: "picked up" });
    } catch (error) {
      console.error("Error updating status to picked up:", error);
    }
  };

  const handleCompleteDelivery = async () => {
    if (!order) return;
    if (otpValue === String(order?.deliveryPin)) {
      try {
        await updateDoc(doc(db, "orders", order.id), { status: "delivered" });
        if (auth.currentUser) {
          await updateDoc(doc(db, "users", auth.currentUser.uid), {
            deliveriesCount: increment(1)
          });
        }
        if (order.customerId) {
          await sendNotification(
            order.customerId,
            "طلبك وصل بالسلامة! 🎉",
            "الطيار سلمك الأوردر بنجاح. شكراً إنك اخترت PedalExpress!",
            "order_update"
          );
        }
        setTimeout(() => {
          navigate("/courier");
        }, 1500);
      } catch (error) {
        console.error("Error completing delivery:", error);
      }
    } else {
      alert("Incorrect Verification Code!");
    }
  };

  const getStepInfo = () => {
    switch (currentStep) {
      case "going-to-pickup":
        return {
          title: "Navigate to Pickup",
          subtitle: "Customer is waiting",
          action: "Arrived at Pickup",
        targetLocation: order?.pickupLocation || [31.0409, 31.3785],
          showOTP: false,
        };
      case "at-pickup":
        return {
          title: "Pickup Package",
          subtitle: "Verify and collect the item",
          action: "Confirm Pickup",
        targetLocation: order?.pickupLocation || [31.0409, 31.3785],
          showOTP: false,
        };
      case "going-to-delivery":
        return {
          title: "Navigate to Delivery",
          subtitle: "Deliver to recipient",
          action: "Arrived at Delivery",
        targetLocation: order?.dropoffLocation || [31.0409, 31.3785],
          showOTP: false,
        };
      case "at-delivery":
        return {
          title: "Complete Delivery",
          subtitle: "Enter verification code",
          action: "Complete",
        targetLocation: order?.dropoffLocation || [31.0409, 31.3785],
          showOTP: true,
        };
    }
  };

  const hasUnreadMessages = order?.hasUnreadMessage && order?.lastMessageSenderId !== auth.currentUser?.uid;

  if (loading) {
    return <div className="h-screen flex items-center justify-center text-gray-500 font-medium">Loading active order...</div>;
  }

  if (!order) {
    return (
      <div className="h-screen flex flex-col items-center justify-center bg-gray-50 p-4 text-center">
        <div className="w-20 h-20 rounded-full bg-gray-100 flex items-center justify-center mb-6">
          <Package className="w-10 h-10 text-gray-400" />
        </div>
        <h2 className="text-xl font-bold text-gray-800">No Active Order</h2>
        <p className="text-gray-500 mt-2 max-w-xs">You don't have any active deliveries right now. Go to the dashboard to accept a new one.</p>
        <Button onClick={() => navigate('/courier')} className="mt-8 bg-blue-600 hover:bg-blue-700">
          Back to Dashboard
        </Button>
      </div>
    );
  }

  const stepInfo = getStepInfo();

  const steps = [
    { key: "going-to-pickup", label: "To Pickup", completed: ["at-pickup", "going-to-delivery", "at-delivery"].includes(currentStep) },
    { key: "at-pickup", label: "Pickup", completed: ["going-to-delivery", "at-delivery"].includes(currentStep) },
    { key: "going-to-delivery", label: "To Delivery", completed: ["at-delivery"].includes(currentStep) },
    { key: "at-delivery", label: "Complete", completed: false },
  ];

  return (
    <div className="h-screen flex flex-col bg-white">
      {/* Header */}
      <div className="flex-shrink-0 bg-white shadow-sm z-10 p-4">
        <div className="flex items-center justify-between mb-4">
          <Button variant="ghost" size="icon" onClick={() => navigate("/courier")} className="rounded-full">
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div className="text-center flex-1">
            <h1 className="font-semibold text-lg">{stepInfo.title}</h1>
            <p className="text-sm text-gray-500">{stepInfo.subtitle}</p>
          </div>
          <div className="w-10" />
        </div>

        {/* Progress Steps */}
        <div className="flex items-center justify-between">
          {steps.map((step, index) => (
            <div key={step.key} className="flex items-center flex-1">
              <div className="flex flex-col items-center">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors ${
                    step.completed
                      ? "bg-green-600"
                      : currentStep === step.key
                      ? "bg-blue-600"
                      : "bg-gray-300"
                  }`}
                >
                  {step.completed ? (
                    <CheckCircle className="w-5 h-5 text-white" />
                  ) : (
                    <span className="text-xs font-bold text-white">{index + 1}</span>
                  )}
                </div>
                <p className="text-xs mt-1 text-gray-600">{step.label}</p>
              </div>
              {index < steps.length - 1 && (
                <div className={`flex-1 h-1 mx-2 ${step.completed ? "bg-green-600" : "bg-gray-300"}`} />
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Visual Status Area */}
      <div className="flex-1 bg-gray-50 flex flex-col items-center justify-center p-6 relative z-0">
        <div className="w-40 h-40 bg-blue-100 rounded-full flex items-center justify-center relative shadow-inner mb-6">
          <motion.div
            animate={{ scale: [1, 1.05, 1] }}
            transition={{ repeat: Infinity, duration: 2 }}
            className="w-32 h-32 bg-blue-600 rounded-full flex items-center justify-center shadow-xl shadow-blue-400/50 text-white"
          >
            <Navigation className="w-16 h-16" />
          </motion.div>
        </div>
        <div className="text-center space-y-2 mb-8">
          <h2 className="text-2xl font-bold text-gray-900">{stepInfo.title}</h2>
          <p className="text-gray-500 text-sm max-w-xs mx-auto">{stepInfo.subtitle}</p>
        </div>
        
        <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(currentStep.includes("pickup") ? (order.pickupAddress || "") : (order.dropoffAddress || order.deliveryAddress || ""))}`} target="_blank" rel="noopener noreferrer">
          <Button className="bg-blue-600 hover:bg-blue-700 shadow-lg shadow-blue-200 rounded-full h-14 px-8 gap-3 text-lg font-semibold">
            <Navigation className="w-5 h-5" />
            Open external Maps
          </Button>
        </a>
      </div>

      {/* Bottom Sheet */}
      <motion.div
        initial={{ y: 100 }}
        animate={{ y: 0 }}
        className="bg-white rounded-t-3xl shadow-2xl p-6 space-y-4"
      >
        {/* Current Location */}
        <Card className="bg-blue-50 border-blue-200 p-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
              <MapPin className="w-5 h-5 text-blue-600" />
            </div>
            <div className="flex-1">
              <p className="text-xs text-gray-600 mb-1">
                {currentStep.includes("pickup") ? "Pickup Location" : "Delivery Location"}
              </p>
              <p className="text-sm font-medium text-gray-900">
            {currentStep.includes("pickup") ? (order.pickupAddress || "N/A") : (order.dropoffAddress || "N/A")}
              </p>
            </div>
        {order.distance && <Badge className="bg-blue-600 text-white border-0">{order.distance} km</Badge>}
          </div>
        </Card>

        {/* Contact Customer */}
        <div className="flex gap-3">
          <a href={customer?.phone ? `tel:${customer.phone}` : "#"} className="flex-1">
            <Button variant="outline" className="w-full h-12 rounded-xl gap-2">
              <Phone className="w-5 h-5" />
              Call {currentStep.includes("pickup") ? "Sender" : "Recipient"}
            </Button>
          </a>
          <div className="relative">
            <Button variant="outline" className="h-12 w-12 rounded-xl" onClick={() => setIsChatOpen(true)}>
              <MessageSquare className="w-5 h-5 text-blue-600" />
            </Button>
            {hasUnreadMessages && <span className="absolute top-0 right-0 w-3.5 h-3.5 bg-red-500 rounded-full border-2 border-white shadow-sm"></span>}
          </div>
        </div>

        <Separator />

        {/* Order Details */}
        <div className="space-y-3">
          <h3 className="font-semibold text-gray-900">Order Details</h3>
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div>
              <p className="text-gray-500 mb-1">Item Type</p>
          <p className="font-medium text-gray-900 capitalize">{order.itemType ? order.itemType.replace("-", " ") : "N/A"}</p>
            </div>
            <div>
              <p className="text-gray-500 mb-1">Weight</p>
          <p className="font-medium text-gray-900">{order.weight ? `${order.weight} kg` : "N/A"}</p>
            </div>
            <div>
              <p className="text-gray-500 mb-1">Your Profit</p>
          <p className="font-medium text-green-600">{order.price ? `${order.price} EGP` : "N/A"}</p>
            </div>
            <div>
              <p className="text-gray-500 mb-1">Order ID</p>
          <p className="font-medium text-gray-900">#{order.id.slice(0, 6).toUpperCase()}</p>
            </div>
          </div>
        </div>

        {/* OTP Input (only show at delivery) */}
        {stepInfo.showOTP && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-3"
          >
            <Separator />
            <div className="text-center space-y-3">
              <h3 className="font-semibold text-gray-900">Enter Verification Code</h3>
              <p className="text-sm text-gray-600">Ask the recipient for the 4-digit code</p>
              <div className="flex justify-center">
                <InputOTP
                  maxLength={4}
                  value={otpValue}
                  onChange={(value) => setOtpValue(value)}
                >
                  <InputOTPGroup>
                    <InputOTPSlot index={0} className="w-14 h-14 text-2xl" />
                    <InputOTPSlot index={1} className="w-14 h-14 text-2xl" />
                    <InputOTPSlot index={2} className="w-14 h-14 text-2xl" />
                    <InputOTPSlot index={3} className="w-14 h-14 text-2xl" />
                  </InputOTPGroup>
                </InputOTP>
              </div>
            </div>
          </motion.div>
        )}

        {/* Action Button */}
        <Button
          onClick={() => {
            if (currentStep === "going-to-pickup") {
              setCurrentStep("at-pickup");
            } else if (currentStep === "at-pickup") {
              handlePickup();
            } else if (currentStep === "going-to-delivery") {
              setCurrentStep("at-delivery");
            } else if (currentStep === "at-delivery") {
              handleCompleteDelivery();
            }
          }}
          disabled={currentStep === "at-delivery" && otpValue.length !== 4}
          className="w-full h-12 bg-blue-600 hover:bg-blue-700 rounded-xl text-base font-semibold"
        >
          {stepInfo.action}
        </Button>
      </motion.div>

      {isChatOpen && (
        <ChatBox
          orderId={order.id}
          currentUserId={auth.currentUser?.uid || ""}
          isDelivered={order.status === "delivered"}
          recipientId={order.customerId}
          onClose={() => setIsChatOpen(false)}
        />
      )}
    </div>
  );
}
