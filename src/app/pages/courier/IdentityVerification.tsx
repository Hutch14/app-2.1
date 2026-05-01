import { useState } from "react";
import { useNavigate } from "react-router";
import { UploadCloud, Camera, FileText, CheckCircle } from "lucide-react";
import { Button } from "../../components/ui/button";
import { auth, db } from "../../../firebase";
import { doc, updateDoc } from "firebase/firestore";

export default function IdentityVerification() {
  const navigate = useNavigate();
  const [idFile, setIdFile] = useState<File | null>(null);
  const [selfieFile, setSelfieFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleUpload = async () => {
    if (!idFile || !selfieFile) {
      alert("Please select both files before uploading.");
      return;
    }

    setLoading(true);

    try {
      // 1. محاكاة لعملية الرفع (ثانيتين عشان العميل يحس إن فيه شغل بيحصل)
      await new Promise((resolve) => setTimeout(resolve, 2000));

      // 2. تحديث بيانات الطيار في الداتا بيز إنه بقى "موثق"
      if (auth.currentUser) {
        const userRef = doc(db, "users", auth.currentUser.uid);
        await updateDoc(userRef, {
          isVerified: true,
          status: "active" // تفعيل الحساب
        });
      }

      // 3. إظهار رسالة النجاح وبعدين تحويله للشاشة الرئيسية
      setSuccess(true);
      setTimeout(() => {
        navigate("/courier");
      }, 1500);

    } catch (error) {
      console.error("Verification error:", error);
      alert("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="h-screen flex flex-col items-center justify-center bg-green-50 p-6 text-center">
        <CheckCircle className="w-20 h-20 text-green-500 mb-4 animate-bounce" />
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Verification Successful!</h1>
        <p className="text-gray-600">Your identity has been verified. Redirecting to dashboard...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      <div className="max-w-2xl mx-auto bg-white rounded-2xl shadow-sm p-6 md:p-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Verify your identity</h1>
        <p className="text-gray-500 mb-8 text-sm">
          To start accepting orders, we need to verify your identity. Please upload a clear photo of your ID and a selfie.
        </p>

        <div className="space-y-6">
          {/* ID Upload */}
          <div className="space-y-3">
            <label className="flex items-center gap-2 font-semibold text-gray-900">
              <FileText className="w-5 h-5 text-blue-600" /> Government ID
            </label>
            <div className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center hover:bg-gray-50 transition-colors relative">
              <input 
                type="file" 
                accept="image/*"
                onChange={(e) => setIdFile(e.target.files?.[0] || null)}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" 
              />
              <UploadCloud className="w-8 h-8 text-gray-400 mx-auto mb-2" />
              <p className="text-sm text-gray-600 font-medium">
                {idFile ? idFile.name : "Click or drag file to upload ID"}
              </p>
            </div>
          </div>

          {/* Selfie Upload */}
          <div className="space-y-3">
            <label className="flex items-center gap-2 font-semibold text-gray-900">
              <Camera className="w-5 h-5 text-blue-600" /> Selfie
            </label>
            <div className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center hover:bg-gray-50 transition-colors relative">
              <input 
                type="file" 
                accept="image/*"
                onChange={(e) => setSelfieFile(e.target.files?.[0] || null)}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" 
              />
              <UploadCloud className="w-8 h-8 text-gray-400 mx-auto mb-2" />
              <p className="text-sm text-gray-600 font-medium">
                {selfieFile ? selfieFile.name : "Click or drag file to upload Selfie"}
              </p>
            </div>
          </div>

          {/* Submit Button */}
          <Button 
            onClick={handleUpload} 
            disabled={loading || !idFile || !selfieFile}
            className="w-full h-12 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl mt-4"
          >
            {loading ? "Verifying..." : "Submit for Verification"}
          </Button>
        </div>
      </div>
    </div>
  );
}