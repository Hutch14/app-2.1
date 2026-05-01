import { useState } from "react";
import { useNavigate } from "react-router";
import { ArrowLeft, HelpCircle, ChevronDown, ChevronUp, Mail, Phone } from "lucide-react";
import { Button } from "../components/ui/button";
import { Card } from "../components/ui/card";
import { auth, db } from "../../firebase";

export default function HelpCenter() {
  const navigate = useNavigate();
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  const faqs = [
    { question: "How do I track my order?", answer: "You can track your active orders directly from your Customer Dashboard by clicking on the specific order." },
    { question: "How do I change my account role?", answer: "Currently, accounts are locked to the role chosen at signup. To switch from Customer to Courier, you must create a new account." },
    { question: "How long does identity verification take?", answer: "For couriers, identity verification usually takes 24-48 hours. You will be notified once approved." },
    { question: "What happens if a delivery is delayed?", answer: "If a delivery is delayed, please contact the courier directly via the app or reach out to our support team." }
  ];

  return (
    <div className="min-h-screen bg-gray-50 pb-8">
      {/* Header */}
      <div className="bg-blue-600 pb-24 pt-4 px-4 text-white">
        <div className="flex items-center gap-3 mb-8">
          <Button variant="ghost" size="icon" onClick={() => navigate("/profile")} className="text-white hover:bg-white/20 rounded-full">
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <h1 className="font-bold text-lg">Help Center</h1>
        </div>
      </div>

      <div className="px-4 -mt-20 space-y-6">
        {/* Support Contact Card */}
        <Card className="p-6 shadow-lg">
          <div className="flex items-center gap-3 mb-4 border-b pb-4">
            <div className="w-10 h-10 bg-purple-100 text-purple-600 rounded-full flex items-center justify-center">
              <HelpCircle className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-gray-900">Contact Support</h2>
              <p className="text-xs text-gray-500">We're here to help 24/7</p>
            </div>
          </div>
          
          <div className="space-y-3">
            <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
              <Mail className="w-5 h-5 text-gray-500" />
              <span className="text-sm font-medium text-gray-700">support@pedalexpress.com</span>
            </div>
            <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
              <Phone className="w-5 h-5 text-gray-500" />
              <span className="text-sm font-medium text-gray-700">+1 (800) 123-4567</span>
            </div>
          </div>
        </Card>

        {/* FAQs */}
        <h3 className="font-bold text-gray-900 px-1 text-lg">Frequently Asked Questions</h3>
        <div className="space-y-3">
          {faqs.map((faq, index) => (
            <Card 
              key={index} 
              className="p-4 cursor-pointer hover:bg-gray-50 transition-colors"
              onClick={() => setOpenFaq(openFaq === index ? null : index)}
            >
              <div className="flex justify-between items-center">
                <span className="font-medium text-sm text-gray-900">{faq.question}</span>
                {openFaq === index ? <ChevronUp className="w-5 h-5 text-gray-400" /> : <ChevronDown className="w-5 h-5 text-gray-400" />}
              </div>
              {openFaq === index && (
                <div className="mt-3 text-sm text-gray-600 border-t pt-3">
                  {faq.answer}
                </div>
              )}
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}