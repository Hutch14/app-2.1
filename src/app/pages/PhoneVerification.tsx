import { useState, useRef } from "react";
import { useNavigate } from "react-router";
import { ArrowLeft, Phone, Check } from "lucide-react";
import { Button } from "../components/ui/button";
import { Card } from "../components/ui/card";
import { Input } from "../components/ui/input";

export default function PhoneVerification() {
  const navigate = useNavigate();
  const [phoneNumber, setPhoneNumber] = useState("");
  const [codeSent, setCodeSent] = useState(false);
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [isVerifying, setIsVerifying] = useState(false);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  const handleSendCode = () => {
    if (phoneNumber.length >= 10) {
      setCodeSent(true);
    }
  };

  const handleOtpChange = (index: number, value: string) => {
    if (value.length > 1) {
      value = value[0];
    }

    if (/^\d*$/.test(value)) {
      const newOtp = [...otp];
      newOtp[index] = value;
      setOtp(newOtp);

      // Auto-focus next input
      if (value && index < 5) {
        inputRefs.current[index + 1]?.focus();
      }
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleVerify = () => {
    setIsVerifying(true);
    setTimeout(() => {
      navigate("/");
    }, 1500);
  };

  const isOtpComplete = otp.every(digit => digit !== "");

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-blue-100 flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Back Button */}
        <Button
          variant="ghost"
          size="icon"
          onClick={() => navigate(-1)}
          className="rounded-full mb-6"
        >
          <ArrowLeft className="w-5 h-5" />
        </Button>

        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-20 h-20 rounded-full bg-blue-600 flex items-center justify-center mx-auto mb-4 shadow-lg">
            <Phone className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Verify Phone Number</h1>
          <p className="text-gray-600">
            {codeSent
              ? `We sent a code to ${phoneNumber}`
              : "Enter your phone number to receive a verification code"
            }
          </p>
        </div>

        {/* Content */}
        <Card className="p-6 shadow-xl">
          {!codeSent ? (
            /* Phone Number Input */
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Phone Number
                </label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <Input
                    type="tel"
                    placeholder="+1 (555) 000-0000"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    className="pl-10 h-12"
                  />
                </div>
              </div>

              <Button
                onClick={handleSendCode}
                disabled={phoneNumber.length < 10}
                className="w-full h-12 bg-blue-600 hover:bg-blue-700 rounded-xl text-base font-semibold disabled:bg-gray-300"
              >
                Send Code
              </Button>
            </div>
          ) : (
            /* OTP Input */
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-4 text-center">
                  Enter Verification Code
                </label>
                <div className="flex gap-2 justify-center">
                  {otp.map((digit, index) => (
                    <input
                      key={index}
                      ref={(el) => (inputRefs.current[index] = el)}
                      type="text"
                      inputMode="numeric"
                      maxLength={1}
                      value={digit}
                      onChange={(e) => handleOtpChange(index, e.target.value)}
                      onKeyDown={(e) => handleKeyDown(index, e)}
                      className="w-12 h-14 text-center text-2xl font-bold border-2 border-gray-300 rounded-xl focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20 outline-none transition-all"
                    />
                  ))}
                </div>
              </div>

              <Button
                onClick={handleVerify}
                disabled={!isOtpComplete || isVerifying}
                className="w-full h-12 bg-blue-600 hover:bg-blue-700 rounded-xl text-base font-semibold disabled:bg-gray-300"
              >
                {isVerifying ? (
                  <div className="flex items-center gap-2">
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Verifying...
                  </div>
                ) : (
                  <>
                    <Check className="w-5 h-5 mr-2" />
                    Verify & Continue
                  </>
                )}
              </Button>

              {/* Resend Code */}
              <div className="text-center">
                <button className="text-sm text-gray-600 hover:text-blue-600">
                  Didn't receive the code?{" "}
                  <span className="font-semibold text-blue-600">Resend</span>
                </button>
              </div>

              {/* Change Number */}
              <div className="text-center">
                <button
                  onClick={() => setCodeSent(false)}
                  className="text-sm text-gray-500 hover:text-gray-700"
                >
                  Change phone number
                </button>
              </div>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
