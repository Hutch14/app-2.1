import { useEffect, useState } from "react";
import { createBrowserRouter, Navigate, Outlet, useLocation } from "react-router";
import { onAuthStateChanged } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { auth, db } from "../firebase";

// Import Pages
import CustomerDashboard from "./pages/customer/CustomerDashboard";
import OrderCreation from "./pages/customer/OrderCreation";
import ActiveDelivery from "./pages/customer/ActiveDelivery";
import MyOrders from "./pages/customer/MyOrders";
import CourierDashboard from "./pages/courier/CourierDashboard";
import CourierOrderExecution from "./pages/courier/CourierOrderExecution";
import MyEarnings from "./pages/courier/MyEarnings";
import IdentityVerification from "./pages/courier/IdentityVerification";
import PendingReview from "./pages/courier/PendingReview";
import RoleSelector from "./pages/RoleSelector";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import PhoneVerification from "./pages/PhoneVerification";
import ProfileSettings from "./pages/ProfileSettings";
import EditProfile from "./pages/EditProfile";
import SecuritySettings from "./pages/SecuritySettings";
import HelpCenter from "./pages/HelpCenter";
import Notifications from "./pages/Notifications";
import RatingScreen from "./pages/RatingScreen";
import AdminDashboard from "./pages/courier/AdminDashboard";



// AuthGuard Component for Role & Verification Protection
const AuthGuard = ({ allowedRole, requireVerified }: { allowedRole?: string, requireVerified?: boolean }) => {
  const [loading, setLoading] = useState(true);
  const [userRole, setUserRole] = useState<string | null>(null);
  const [userStatus, setUserStatus] = useState<string | null>(null);
  const location = useLocation();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        const docSnap = await getDoc(doc(db, "users", user.uid));
        if (docSnap.exists()) {
          setUserRole(docSnap.data().role);
          setUserStatus(docSnap.data().status);
        }
      } else {
        setUserRole(null);
      }
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  if (loading) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;

  if (!userRole) return <Navigate to="/login" state={{ from: location }} replace />;

  if (allowedRole && userRole !== allowedRole) {
    return <Navigate to={userRole === "customer" ? "/customer" : "/courier"} replace />;
  }

  if (allowedRole === "courier" && requireVerified && userStatus !== "active") {
    if (userStatus === "pending") return <Navigate to="/courier/pending-review" replace />;
    return <Navigate to="/courier/verify-identity" replace />;
  }

  return <Outlet />;
};

export const router = createBrowserRouter([
  // Public / Shared Routes
  { path: "/", Component: RoleSelector },
  { path: "/login", Component: Login },
  { path: "/signup", Component: Signup },
  { path: "/phone-verification", Component: PhoneVerification },
  { path: "/profile", Component: ProfileSettings },
  { path: "/profile/edit", Component: EditProfile },
  { path: "/profile/security", Component: SecuritySettings },
  { path: "/help", Component: HelpCenter },
  { path: "/notifications", Component: Notifications },
  { path: "/rating", Component: RatingScreen },
  { path: "/admin", Component: AdminDashboard },

  // Protected Customer Routes
  {
    element: <AuthGuard allowedRole="customer" />,
    children: [
      { path: "/customer", Component: CustomerDashboard },
      { path: "/customer/order", Component: OrderCreation },
      { path: "/customer/tracking/:orderId", Component: ActiveDelivery },
      { path: "/customer/orders", Component: MyOrders },
    ]
  },

  // Protected Courier Routes (Requires Verification)
  {
    element: <AuthGuard allowedRole="courier" requireVerified={true} />,
    children: [
      { path: "/courier", Component: CourierDashboard },
      // 👇 تم تعديل المسار هنا ليتوافق مع الـ Dashboard
      { path: "/courier/orders", Component: CourierOrderExecution }, 
      { path: "/courier/earnings", Component: MyEarnings },
    ]
  },

  // Protected Courier Routes (For Unverified/Pending Couriers)
  {
    element: <AuthGuard allowedRole="courier" requireVerified={false} />,
    children: [
      { path: "/courier/verify-identity", Component: IdentityVerification },
      { path: "/courier/pending-review", Component: PendingReview },
    ]
  }
]);