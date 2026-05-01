import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import { ArrowLeft, User, Shield, CheckCircle, Bell, HelpCircle, LogOut, ChevronRight } from "lucide-react";
import { Button } from "../components/ui/button";
import { Card } from "../components/ui/card";
import { auth, db } from "../../firebase";
import { signOut } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";

export default function ProfileSettings() {
  const navigate = useNavigate();
  const [userData, setUserData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUserData = async () => {
      if (auth.currentUser) {
        try {
          const docRef = doc(db, "users", auth.currentUser.uid);
          const docSnap = await getDoc(docRef);
          if (docSnap.exists()) {
            setUserData(docSnap.data());
          }
        } catch (error) {
          console.error("Error fetching user data:", error);
        }
      }
      setLoading(false);
    };

    fetchUserData();
  }, []);

  const handleLogout = async () => {
    try {
      await signOut(auth);
      navigate("/login");
    } catch (error) {
      console.error("Error signing out:", error);
    }
  };

  const handleBack = () => {
    if (userData?.role === "courier") {
      navigate("/courier");
    } else {
      navigate("/customer");
    }
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return "N/A";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  };

  // Dynamic menu based on user role
  const menuItems = [
    { icon: User, label: "Edit Profile", desc: "Update your personal information", path: "/profile/edit", color: "text-blue-600", bg: "bg-blue-100" },
    { icon: Shield, label: "Security Settings", desc: "Password, 2FA, and privacy", path: "/profile/security", color: "text-green-600", bg: "bg-green-100" },
    // Only show verification for couriers
    ...(userData?.role === "courier" ? [{ icon: CheckCircle, label: "Identity Verification", desc: "Verify your courier account", path: "/courier/verify-identity", color: "text-teal-600", bg: "bg-teal-100" }] : []),
    { icon: Bell, label: "Notification Toggles", desc: "Manage your alerts and preferences", path: "/notifications", color: "text-orange-600", bg: "bg-orange-100" },
    { icon: HelpCircle, label: "Help Center", desc: "FAQs and support", path: "/help", color: "text-purple-600", bg: "bg-purple-100" },
  ];

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-8">
      {/* Header */}
      <div className="bg-blue-600 pb-24 pt-4 px-4 text-white">
        <div className="flex items-center gap-3 mb-8">
          <Button variant="ghost" size="icon" onClick={handleBack} className="text-white hover:bg-white/20 rounded-full">
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <h1 className="font-bold text-lg">Profile Settings</h1>
        </div>
      </div>

      {/* User Info Card */}
      <div className="px-4 -mt-20 mb-6">
        <Card className="p-6 flex flex-col items-center text-center shadow-lg">
          <div className="w-20 h-20 bg-gray-200 rounded-full flex items-center justify-center mb-3 text-2xl font-bold text-gray-500 uppercase border-4 border-white shadow-sm">
            {userData?.name?.charAt(0) || "U"}
          </div>
          <h2 className="text-xl font-bold text-gray-900">{userData?.name || "User Name"}</h2>
          <p className="text-sm text-gray-500 mb-2">{userData?.email}</p>
          <span className={`px-3 py-1 rounded-full text-xs font-semibold uppercase ${userData?.role === 'courier' ? 'bg-orange-100 text-orange-700' : 'bg-blue-100 text-blue-700'}`}>
            {userData?.role || "Role"}
          </span>
        </Card>
      </div>

      {/* Settings Menu */}
      <div className="px-4 space-y-3 mb-8">
        {menuItems.map((item, index) => {
          const Icon = item.icon;
          return (
            <Card 
              key={index} 
              className="p-4 flex items-center gap-4 cursor-pointer hover:bg-gray-50 transition-colors"
              onClick={() => navigate(item.path)}
            >
              <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${item.bg}`}>
                <Icon className={`w-5 h-5 ${item.color}`} />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-gray-900 text-sm">{item.label}</h3>
                <p className="text-xs text-gray-500">{item.desc}</p>
              </div>
              <ChevronRight className="w-5 h-5 text-gray-400" />
            </Card>
          );
        })}
      </div>

      {/* App Info & Logout */}
      <div className="px-4 space-y-4">
        <div className="flex justify-between items-center px-2 text-xs text-gray-500 font-medium">
          <span>App Version</span>
          <span>2.5.1 (MVP)</span>
        </div>
        <div className="flex justify-between items-center px-2 text-xs text-gray-500 font-medium pb-4 border-b">
          <span>Account Created</span>
          <span>{formatDate(userData?.createdAt)}</span>
        </div>

        <Button 
          variant="outline" 
          onClick={handleLogout}
          className="w-full h-12 text-red-600 border-red-200 hover:bg-red-50 hover:text-red-700 font-semibold rounded-xl flex items-center justify-center gap-2"
        >
          <LogOut className="w-5 h-5" />
          Logout
        </Button>
      </div>
    </div>
  );
}