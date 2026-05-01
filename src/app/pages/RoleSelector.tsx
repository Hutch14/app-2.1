import { useNavigate } from "react-router";
import { Package, Bike } from "lucide-react";
import { Button } from "../components/ui/button";
import { Card } from "../components/ui/card";

export default function RoleSelector() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-gray-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md space-y-8">
        <div className="text-center space-y-3">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-blue-600 mb-4">
            <Bike className="w-9 h-9 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900">PedalExpress</h1>
          <p className="text-gray-600">Fast, eco-friendly bicycle delivery service</p>
        </div>

        <div className="space-y-4">
          <Card className="p-6 hover:shadow-lg transition-shadow cursor-pointer border-2 border-transparent hover:border-blue-600" onClick={() => navigate("/customer")}>
            <div className="flex items-start gap-4">
              <div className="flex-shrink-0 w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center">
                <Package className="w-6 h-6 text-blue-600" />
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-gray-900 mb-1">Send a Package</h3>
                <p className="text-sm text-gray-600">Quick delivery for documents, bags, and small items</p>
              </div>
            </div>
          </Card>

          <Card className="p-6 hover:shadow-lg transition-shadow cursor-pointer border-2 border-transparent hover:border-blue-600" onClick={() => navigate("/courier")}>
            <div className="flex items-start gap-4">
              <div className="flex-shrink-0 w-12 h-12 rounded-full bg-green-100 flex items-center justify-center">
                <Bike className="w-6 h-6 text-green-600" />
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-gray-900 mb-1">Become a Courier</h3>
                <p className="text-sm text-gray-600">Earn money delivering packages on your bicycle</p>
              </div>
            </div>
          </Card>
        </div>

        <div className="text-center pt-4">
          <p className="text-sm text-gray-600 mb-2">
            Already have an account?{" "}
            <button
              onClick={() => navigate("/login")}
              className="text-blue-600 hover:text-blue-700 font-semibold"
            >
              Sign In
            </button>
          </p>
          <p className="text-sm text-gray-600">
            New to PedalExpress?{" "}
            <button
              onClick={() => navigate("/signup")}
              className="text-blue-600 hover:text-blue-700 font-semibold"
            >
              Create Account
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
