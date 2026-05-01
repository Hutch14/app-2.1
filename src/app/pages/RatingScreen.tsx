import { useState } from "react";
import { useNavigate, useLocation } from "react-router";
import { Star, Send, X, ThumbsUp } from "lucide-react";
import { Button } from "../components/ui/button";
import { Card } from "../components/ui/card";
import { motion, AnimatePresence } from "motion/react";
import { db } from "../../firebase";
import { doc, updateDoc } from "firebase/firestore";

interface RatingScreenProps {
  courierName?: string;
  courierAvatar?: string;
  orderId?: string;
  onClose?: () => void;
}

export default function RatingScreen({
  courierName,
  courierAvatar,
  orderId,
  onClose,
}: RatingScreenProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const state = (location.state as { orderId?: string; courierId?: string; courierName?: string; courierAvatar?: string }) || {};
  
  const finalCourierName = courierName || state.courierName || "Courier";
  const finalCourierAvatar = courierAvatar || state.courierAvatar || "🛵";
  const finalOrderId = orderId || state.orderId || "";

  const [rating, setRating] = useState(0);
  const [hoveredRating, setHoveredRating] = useState(0);
  const [review, setReview] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [hasIssue, setHasIssue] = useState(false);

  const handleSubmit = async () => {
    if (rating === 0) return;

    setIsSubmitting(true);
    try {
      if (finalOrderId) {
        await updateDoc(doc(db, "orders", finalOrderId), {
          rating: rating,
          feedback: review,
          hasIssue: hasIssue
        });
      }
      setIsSubmitting(false);
      setIsSubmitted(true);
      setTimeout(() => {
        if (onClose) {
          onClose();
        } else {
          navigate("/customer");
        }
      }, 2000);
    } catch (error) {
      console.error("Failed to submit rating", error);
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    if (onClose) {
      onClose();
    } else {
      navigate("/customer");
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-end sm:items-center justify-center z-50 p-4 animate-in fade-in duration-200">
      <motion.div
        initial={{ y: 100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 100, opacity: 0 }}
        className="w-full max-w-md"
      >
        <Card className="p-6 rounded-t-3xl sm:rounded-3xl shadow-2xl relative overflow-hidden">
          <AnimatePresence mode="wait">
            {!isSubmitted ? (
              <motion.div
                key="form"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                {/* Close Button */}
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={handleClose}
                  className="absolute top-4 right-4 rounded-full"
                >
                  <X className="w-5 h-5" />
                </Button>

                {/* Header */}
                <div className="text-center mb-6">
                  <h2 className="text-2xl font-bold text-gray-900 mb-2">
                    Rate Your Experience
                  </h2>
                  <p className="text-gray-600">How was your delivery?</p>
                </div>

                {/* Courier Info */}
                <div className="flex items-center justify-center gap-3 mb-6">
                  <div className="w-16 h-16 rounded-full bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center text-white text-xl font-bold shadow-lg">
                  {finalCourierAvatar}
                  </div>
                  <div className="text-left">
                  <p className="font-semibold text-gray-900">{finalCourierName}</p>
                    <p className="text-sm text-gray-500">Your Courier</p>
                  </div>
                </div>

                {/* Star Rating */}
                <div className="flex justify-center gap-2 mb-6">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      onClick={() => setRating(star)}
                      onMouseEnter={() => setHoveredRating(star)}
                      onMouseLeave={() => setHoveredRating(0)}
                      className="transition-transform hover:scale-110 active:scale-95"
                    >
                      <Star
                        className={`w-12 h-12 transition-colors ${
                          star <= (hoveredRating || rating)
                            ? "fill-yellow-400 text-yellow-400"
                            : "text-gray-300"
                        }`}
                      />
                    </button>
                  ))}
                </div>

                {/* Rating Text */}
                {rating > 0 && (
                  <motion.p
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-center font-semibold text-gray-900 mb-6"
                  >
                    {rating === 5 && "Excellent! 🎉"}
                    {rating === 4 && "Great! 👍"}
                    {rating === 3 && "Good 😊"}
                    {rating === 2 && "Could be better 😕"}
                    {rating === 1 && "Not satisfied 😞"}
                  </motion.p>
                )}

                {/* Report Issue Toggle */}
                <div className="flex items-center justify-center gap-2 mb-4">
                  <input
                    type="checkbox"
                    id="hasIssue"
                    checked={hasIssue}
                    onChange={(e) => setHasIssue(e.target.checked)}
                    className="w-4 h-4 text-blue-600 rounded border-gray-300 focus:ring-blue-600 cursor-pointer"
                  />
                  <label htmlFor="hasIssue" className="text-sm text-gray-700 font-medium cursor-pointer">
                    Report a problem with this delivery
                  </label>
                </div>

                {/* Review Text Area */}
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-2 text-left">
                    {hasIssue ? "Issue details" : "Share your experience (optional)"}
                  </label>
                  <textarea
                    value={review}
                    onChange={(e) => setReview(e.target.value)}
                    placeholder={hasIssue ? "Please describe the problem you faced..." : "Leave a feedback (optional)..."}
                    rows={4}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20 outline-none resize-none transition-all"
                    maxLength={500}
                  />
                  <p className="text-xs text-gray-500 mt-1 text-right">
                    {review.length}/500
                  </p>
                </div>

                {/* Submit Button */}
                <Button
                  onClick={handleSubmit}
                  disabled={rating === 0 || isSubmitting}
                  className="w-full h-12 bg-blue-600 hover:bg-blue-700 rounded-xl text-base font-semibold disabled:bg-gray-300"
                >
                  {isSubmitting ? (
                    <div className="flex items-center gap-2">
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      Submitting...
                    </div>
                  ) : (
                    <>
                      <Send className="w-5 h-5 mr-2" />
                      Submit Review
                    </>
                  )}
                </Button>

                {rating === 0 && (
                  <p className="text-sm text-gray-500 text-center mt-3">
                    Please select a rating to continue
                  </p>
                )}
              </motion.div>
            ) : (
              /* Success State */
              <motion.div
                key="success"
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="text-center py-8"
              >
                <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
                  <ThumbsUp className="w-10 h-10 text-green-600" />
                </div>
                <h2 className="text-2xl font-bold text-gray-900 mb-2">
                  Thank You!
                </h2>
                <p className="text-gray-600">
                  Your feedback helps us improve our service
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </Card>
      </motion.div>
    </div>
  );
}
