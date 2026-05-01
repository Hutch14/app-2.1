import { useState, useEffect, useRef } from "react";
import { X, Send } from "lucide-react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { db } from "../../firebase";
import { collection, addDoc, query, orderBy, onSnapshot, serverTimestamp, updateDoc, doc } from "firebase/firestore";
import { sendNotification } from "../../utils/notificationService";

interface ChatBoxProps {
  orderId: string;
  currentUserId: string;
  isDelivered: boolean;
  recipientId?: string;
  onClose: () => void;
}

interface Message {
  id: string;
  text: string;
  senderId: string;
  timestamp: any;
}

export default function ChatBox({ orderId, currentUserId, isDelivered, recipientId, onClose }: ChatBoxProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const q = query(
      collection(db, "orders", orderId, "messages"),
      orderBy("timestamp", "asc")
    );
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const msgs: Message[] = [];
      snapshot.forEach((doc) => {
        msgs.push({ id: doc.id, ...doc.data() } as Message);
      });
      setMessages(msgs);
      setTimeout(() => messagesEndRef.current?.scrollIntoView({ behavior: "smooth" }), 100);
    });
    return () => unsubscribe();
  }, [orderId]);

  useEffect(() => {
    // Clear the unread badge when chat is open and a new message is received
    if (orderId && messages.length > 0) {
      const lastMsg = messages[messages.length - 1];
      if (lastMsg.senderId !== currentUserId) {
        updateDoc(doc(db, "orders", orderId), { hasUnreadMessage: false }).catch(() => {});
      }
    }
  }, [messages, orderId, currentUserId]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || isDelivered) return;
    
    const text = newMessage.trim();
    setNewMessage("");
    try {
      await addDoc(collection(db, "orders", orderId, "messages"), {
        text,
        senderId: currentUserId,
        timestamp: serverTimestamp()
      });
      
      await updateDoc(doc(db, "orders", orderId), {
        hasUnreadMessage: true,
        lastMessageSenderId: currentUserId
      });
      
      if (recipientId) {
        await sendNotification(
          recipientId,
          "New Message",
          `New message regarding order #${orderId.slice(0, 6).toUpperCase()}`,
          "order" as any
        );
      }
    } catch (error) {
      console.error("Error sending message:", error);
    }
  };

  return (
    <div className="fixed bottom-4 right-4 w-80 bg-white rounded-2xl shadow-2xl border border-gray-200 flex flex-col overflow-hidden z-[9999]">
      <div className="bg-blue-600 p-3 flex justify-between items-center text-white">
        <h3 className="font-semibold">Chat</h3>
        <Button variant="ghost" size="icon" className="text-white hover:bg-blue-700 hover:text-white rounded-full w-8 h-8" onClick={onClose}>
          <X className="w-5 h-5" />
        </Button>
      </div>
      <div className="flex-1 p-3 overflow-y-auto h-80 bg-gray-50 flex flex-col gap-2">
        {messages.map((msg) => {
          const isMe = msg.senderId === currentUserId;
          return (
            <div key={msg.id} className={`max-w-[80%] rounded-xl p-2 px-3 text-sm ${isMe ? 'bg-blue-600 text-white self-end rounded-tl-xl rounded-tr-xl rounded-bl-xl rounded-br-sm' : 'bg-gray-200 text-gray-800 self-start rounded-tl-xl rounded-tr-xl rounded-br-xl rounded-bl-sm'}`}>
              {msg.text}
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>
      <form onSubmit={handleSend} className="p-3 bg-white border-t border-gray-100 flex gap-2">
        <Input
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
          placeholder={isDelivered ? "Chat locked" : "Type a message..."}
          disabled={isDelivered}
          className="flex-1 rounded-full bg-gray-100 border-transparent focus-visible:ring-blue-500"
        />
        <Button type="submit" disabled={!newMessage.trim() || isDelivered} size="icon" className="rounded-full bg-blue-600 hover:bg-blue-700 flex-shrink-0">
          <Send className="w-4 h-4" />
        </Button>
      </form>
    </div>
  );
}