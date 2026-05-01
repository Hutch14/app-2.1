import { useNavigate } from "react-router";
import { Clock, CheckCircle, ArrowLeft, Home } from "lucide-react";
import { Button } from "../../components/ui/button";
import { Card } from "../../components/ui/card";

export default function PendingReview() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-blue-100 flex flex-col">
      {/* Header */}
      <div className="p-4">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => navigate("/courier")}
          className="rounded-full"
        >
          <ArrowLeft className="w-5 h-5" />
        </Button>
      </div>

      {/* Content */}
      <div className="flex-1 flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          {/* Illustration */}
          <div className="text-center mb-8">
            <div className="relative inline-block mb-6">
              {/* Animated Clock */}
              <div className="w-32 h-32 rounded-full bg-blue-600 flex items-center justify-center shadow-2xl">
                <Clock className="w-16 h-16 text-white animate-pulse" />
              </div>
              {/* Floating Icons */}
              <div className="absolute -top-2 -right-2 w-12 h-12 rounded-full bg-green-500 flex items-center justify-center shadow-lg animate-bounce">
                <CheckCircle className="w-6 h-6 text-white" />
              </div>
            </div>

            <h1 className="text-3xl font-bold text-gray-900 mb-3">
              Application Under Review
            </h1>
            <p className="text-gray-600 text-lg">
              We are verifying your documents
            </p>
          </div>

          {/* Info Card */}
          <Card className="p-6 shadow-xl mb-6">
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                  <span className="text-blue-600 font-bold">1</span>
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 mb-1">Documents Received</h3>
                  <p className="text-sm text-gray-600">
                    Your selfie and ID documents have been successfully uploaded
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                  <span className="text-blue-600 font-bold">2</span>
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 mb-1">Verification in Progress</h3>
                  <p className="text-sm text-gray-600">
                    Our team is reviewing your information for authenticity
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center flex-shrink-0">
                  <span className="text-gray-500 font-bold">3</span>
                </div>
                <div>
                  <h3 className="font-semibold text-gray-500 mb-1">Approval Pending</h3>
                  <p className="text-sm text-gray-500">
                    You will be notified once your account is approved
                  </p>
                </div>
              </div>
            </div>
          </Card>

          {/* Timeline */}
          <Card className="p-6 bg-blue-50 border-blue-200 mb-6">
            <div className="flex items-center gap-3 mb-2">
              <Clock className="w-5 h-5 text-blue-600" />
              <h3 className="font-semibold text-blue-900">Expected Timeline</h3>
            </div>
            <p className="text-blue-800 text-sm">
              This usually takes up to <span className="font-bold">24 hours</span>. You will receive a notification once approved.
            </p>
          </Card>

          {/* Actions */}
          <div className="space-y-3">
            <Button
              onClick={() => navigate("/courier")}
              className="w-full h-12 bg-blue-600 hover:bg-blue-700 rounded-xl font-semibold"
            >
              <Home className="w-5 h-5 mr-2" />
              Back to Dashboard
            </Button>
            <Button
              variant="outline"
              className="w-full h-12 rounded-xl font-semibold"
            >
              Contact Support
            </Button>
          </div>

          {/* Bottom Note */}
          <p className="text-center text-sm text-gray-500 mt-6">
            Check your email and notifications for updates
          </p>
        </div>
      </div>
    </div>
  );
}
