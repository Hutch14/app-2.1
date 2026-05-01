import { useState } from "react";
import { useNavigate } from "react-router";
import { ArrowLeft, MapPin, FileText, ShoppingBag, Package, Camera, CreditCard, Banknote, Plus, AlertCircle } from "lucide-react";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { Label } from "../../components/ui/label";
import { Card } from "../../components/ui/card";
import { Separator } from "../../components/ui/separator";
import { RadioGroup, RadioGroupItem } from "../../components/ui/radio-group";
import { ItemType } from "../../types";
import { auth, db } from "../../../firebase";
import { collection, addDoc } from "firebase/firestore";

export default function OrderCreation() {
  const navigate = useNavigate();
  const [pickupAddress, setPickupAddress] = useState("123 Main St, New York, NY 10001");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [itemType, setItemType] = useState<ItemType>("document");
  const [paymentMethod, setPaymentMethod] = useState("online");
  const [weight, setWeight] = useState<string>("");
  const [hasPhoto, setHasPhoto] = useState(false);
  const [loading, setLoading] = useState(false);

  const FIXED_PRICE = 50; // Fixed price in EGP
  const isOverweight = Number(weight) > 5;

  const handleCreateOrder = async () => {
    if (!auth.currentUser || isOverweight || !weight) return;
    setLoading(true);
    try {
      const deliveryPin = Math.floor(1000 + Math.random() * 9000).toString();
      
      const docRef = await addDoc(collection(db, "orders"), {
        customerId: auth.currentUser.uid,
        pickupAddress,
        deliveryAddress,
        itemType,
        weight: Number(weight),
        paymentMethod,
        price: FIXED_PRICE,
        status: "pending",
        deliveryPin,
        createdAt: new Date().toISOString()
      });
      navigate(`/customer/tracking/${docRef.id}`);
    } catch (error) {
      console.error("Error creating order:", error);
      alert("Failed to create order. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const itemTypes = [
    { value: "document", label: "Document", icon: FileText, description: "Papers, envelopes" },
    { value: "bag", label: "Bag", icon: ShoppingBag, description: "Shopping bags, briefcase" },
    { value: "small-product", label: "Small Product", icon: Package, description: "Books, electronics" },
  ];

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <div className="bg-white shadow-sm p-4 flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={() => navigate("/customer")} className="rounded-full">
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <h1 className="font-semibold text-lg">New Delivery</h1>
      </div>

      <div className="flex-1 overflow-auto p-4 space-y-4 pb-32">
        <Card className="p-4 space-y-4">
          <div className="space-y-2">
            <Label className="text-sm font-medium text-gray-700">Pickup Location</Label>
            <div className="relative">
              <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-green-600" />
              <Input value={pickupAddress} onChange={(e) => setPickupAddress(e.target.value)} className="pl-10 h-12 rounded-xl border-2" placeholder="Enter pickup address" />
            </div>
          </div>
          <Separator />
          <div className="space-y-2">
            <Label className="text-sm font-medium text-gray-700">Delivery Location</Label>
            <div className="relative">
              <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-red-600" />
              <Input value={deliveryAddress} onChange={(e) => setDeliveryAddress(e.target.value)} className="pl-10 h-12 rounded-xl border-2" placeholder="Enter delivery address" />
            </div>
          </div>
        </Card>

        <Card className="p-4 space-y-3">
          <Label className="text-sm font-medium text-gray-700">What are you sending?</Label>
          <RadioGroup value={itemType} onValueChange={(value) => setItemType(value as ItemType)}>
            <div className="space-y-2">
              {itemTypes.map((type) => {
                const IconComponent = type.icon;
                return (
                  <div key={type.value} className={`flex items-center gap-3 p-3 rounded-xl border-2 cursor-pointer transition-all ${itemType === type.value ? "border-blue-600 bg-blue-50" : "border-gray-200 hover:border-gray-300"}`} onClick={() => setItemType(type.value as ItemType)}>
                    <RadioGroupItem value={type.value} id={type.value} />
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center ${itemType === type.value ? "bg-blue-100" : "bg-gray-100"}`}>
                      <IconComponent className={`w-5 h-5 ${itemType === type.value ? "text-blue-600" : "text-gray-600"}`} />
                    </div>
                    <div className="flex-1">
                      <p className="font-medium text-gray-900">{type.label}</p>
                      <p className="text-xs text-gray-500">{type.description}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </RadioGroup>
        </Card>

        <Card className="p-4 space-y-3">
          <Label className="text-sm font-medium text-gray-700">Package Weight (kg)</Label>
          <Input 
            type="number" 
            value={weight} 
            onChange={(e) => setWeight(e.target.value)} 
            placeholder="Enter weight in kg" 
            className={`h-12 rounded-xl border-2 ${isOverweight ? "border-red-500" : ""}`} 
          />
          {isOverweight && (
            <p className="text-sm text-red-600 flex items-center gap-1 mt-1">
              <AlertCircle className="w-4 h-4" /> Maximum weight limit is 5kg
            </p>
          )}
        </Card>

        <Card className="p-4 bg-orange-50 border-orange-200">
          <div className="flex gap-3 items-center">
            <AlertCircle className="w-5 h-5 text-orange-600 flex-shrink-0" />
            <div>
              <p className="font-semibold text-orange-900">Max weight limit: 5kg</p>
              <p className="text-sm text-orange-700">Please ensure your package does not exceed this limit</p>
            </div>
          </div>
        </Card>

        <Card className="p-4 space-y-3">
          <Label className="text-sm font-medium text-gray-700">Payment Method</Label>
          <RadioGroup value={paymentMethod} onValueChange={setPaymentMethod}>
            <div className="space-y-2">
              <div className={`flex items-center gap-3 p-3 rounded-xl border-2 cursor-pointer ${paymentMethod === "online" ? "border-blue-600 bg-blue-50" : "border-gray-200"}`} onClick={() => setPaymentMethod("online")}>
                <RadioGroupItem value="online" id="online" />
                <CreditCard className="w-5 h-5 text-gray-600" />
                <span className="flex-1 font-medium text-gray-900">Online Payment</span>
              </div>
              <div className={`flex items-center gap-3 p-3 rounded-xl border-2 cursor-pointer ${paymentMethod === "cash" ? "border-blue-600 bg-blue-50" : "border-gray-200"}`} onClick={() => setPaymentMethod("cash")}>
                <RadioGroupItem value="cash" id="cash" />
                <Banknote className="w-5 h-5 text-gray-600" />
                <span className="flex-1 font-medium text-gray-900">Cash on Delivery</span>
              </div>
            </div>
          </RadioGroup>
        </Card>

        <Card className="p-4 space-y-3 bg-blue-50 border-blue-200">
          <div className="flex justify-between items-center">
            <span className="font-semibold text-gray-900">Delivery Price</span>
            <span className="font-bold text-2xl text-blue-600">{FIXED_PRICE} EGP</span>
          </div>
          <Separator />
          <p className="text-sm text-gray-600">
            <span className="font-medium">Fixed price for all deliveries</span><br />
            Estimated delivery time: 25-35 minutes
          </p>
        </Card>
      </div>

      <div className="fixed bottom-0 left-0 right-0 bg-white border-t p-4 shadow-lg">
        <Button
          onClick={handleCreateOrder}
          disabled={!deliveryAddress || !weight || isOverweight || loading}
          className="w-full h-12 bg-blue-600 hover:bg-blue-700 rounded-xl text-base font-semibold"
        >
          {loading ? "Processing..." : `Request Courier • ${FIXED_PRICE} EGP`}
        </Button>
      </div>
    </div>
  );
}