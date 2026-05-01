import { db } from '../firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';

export type NotificationType = 'order_update' | 'system' | 'message';

export const sendNotification = async (
  userId: string,
  title: string,
  description: string,
  type: NotificationType = 'order_update'
) => {
  try {
    const notificationsRef = collection(db, 'notifications');
    await addDoc(notificationsRef, {
      userId,
      title,
      description,
      type,
      isRead: false,
      timestamp: serverTimestamp(),
    });
    console.log(`Notification sent to ${userId}: ${title}`);
  } catch (error) {
    console.error('Error sending notification:', error);
  }
};