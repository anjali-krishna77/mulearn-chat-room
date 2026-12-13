
import {
  addDoc,
  arrayUnion,
  collection,
  deleteDoc,
  doc,
  getDoc,
  increment,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';

import { auth, db, isFirebaseConfigured } from '../config/firebase';

function assertFirestore() {
  if (!isFirebaseConfigured || !db) {
    throw new Error(
      'Firestore is not configured. Check your Firebase environment variables.'
    );
  }
}

export function isRoomMember(room, uid) {
  if (!room || !uid) return false;
  if (room.createdBy?.uid === uid) return true;
  return Array.isArray(room.members) && room.members.includes(uid);
}

export function getRoomMemberCount(room) {
  if (!room) return 0;
  if (Array.isArray(room.members) && room.members.length > 0) {
    return room.members.length;
  }
  return room.createdBy?.uid ? 1 : 0;
}

export function subscribeToRooms(callback, onError) {
  if (!isFirebaseConfigured || !db) {
    callback([]);
    return () => { };
  }

  const roomsQuery = query(
    collection(db, 'rooms'),
    where('isPublic', '==', true)
  );

  return onSnapshot(
    roomsQuery,
    (snapshot) => {
      const rooms = snapshot.docs
        .map((item) => ({
          id: item.id,
          ...item.data(),
        }))
        .sort((a, b) => {
          const aTime = a.lastMessageAt?.toMillis?.() ?? 0;
          const bTime = b.lastMessageAt?.toMillis?.() ?? 0;
          return bTime - aTime;
        });

      callback(rooms);
    },
    (error) => {
      console.error('SUBSCRIBE ROOMS ERROR:', error);
      if (onError) onError(error);
    }
  );
}

export function subscribeToRoom(roomId, callback, onError) {
  if (!isFirebaseConfigured || !db || !roomId) {
    callback(null);
    return () => { };
  }

  const roomRef = doc(db, 'rooms', roomId);

  return onSnapshot(
    roomRef,
    (snapshot) => {
      if (!snapshot.exists()) {
        callback(null);
        return;
      }

      callback({ id: snapshot.id, ...snapshot.data() });
    },
    (error) => {
      console.error('SUBSCRIBE ROOM ERROR:', error);
      if (onError) onError(error);
    }
  );
}

export async function createRoom({ name, description = '', category, user }) {
  assertFirestore();

  console.log('1. Starting room creation');

  if (!user?.uid) {
    throw new Error('You must be signed in to create a room.');
  }

  try {
    const cleanName = name.trim();
    const cleanDescription = description.trim();

    console.log('2. User authenticated:', user.uid);
    console.log('3. Sending Firestore write...');

    const senderName =
      user.displayName || user.email?.split('@')[0] || 'Member';

    const slug = cleanName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');

    const docRef = await addDoc(collection(db, 'rooms'), {
      name: cleanName,
      slug: slug || 'room',
      description: cleanDescription,
      category: category || 'General',
      isPublic: true,
      members: [user.uid],
      createdBy: {
        uid: user.uid,
        displayName: senderName,
      },
      createdAt: serverTimestamp(),
      lastMessageAt: serverTimestamp(),
      lastMessageText: 'Channel created — say hello!',
      lastMessageBy: senderName,
      messageCount: 0,
    });

    console.log('4. ROOM CREATED SUCCESSFULLY:', docRef.id);

    return docRef.id;
  } catch (error) {
    console.error(
      'ROOM CREATION FAILED:',
      error.code,
      error.message
    );

    throw error;
  }
}

export async function joinRoom(roomId, currentUser = auth?.currentUser) {
  assertFirestore();

  if (!roomId) {
    throw new Error('Room ID is required.');
  }

  if (!currentUser?.uid) {
    throw new Error('You must be signed in to join a room.');
  }

  const roomRef = doc(db, 'rooms', roomId);
  const snapshot = await getDoc(roomRef);

  if (!snapshot.exists()) {
    throw new Error('This chat room no longer exists.');
  }

  const roomData = snapshot.data();

  if (roomData.isPublic === false) {
    throw new Error('This room is private and cannot be joined directly.');
  }

  if (isRoomMember(roomData, currentUser.uid)) {
    return;
  }

  await updateDoc(roomRef, {
    members: arrayUnion(currentUser.uid),
  });
}

export function subscribeToMessages(roomId, callback, onError) {
  if (!isFirebaseConfigured || !db || !roomId) {
    callback([]);
    return () => { };
  }

  const messagesQuery = query(
    collection(db, 'rooms', roomId, 'messages'),
    orderBy('createdAt', 'asc'),
    limit(200)
  );

  return onSnapshot(
    messagesQuery,
    (snapshot) => {
      const messages = snapshot.docs.map((item) => ({
        id: item.id,
        ...item.data(),
      }));

      callback(messages);
    },
    (error) => {
      console.error('SUBSCRIBE MESSAGES ERROR:', error);
      if (onError) onError(error);
    }
  );
}

export async function sendMessage(roomId, { text, user }) {
  assertFirestore();

  if (!user?.uid) {
    throw new Error('You must be signed in to send a message.');
  }

  const cleanText = text.trim();

  if (!cleanText) return;

  const senderName =
    user.displayName || user.email?.split('@')[0] || 'Member';

  const batch = writeBatch(db);

  const messageRef = doc(
    collection(db, 'rooms', roomId, 'messages')
  );

  const roomRef = doc(db, 'rooms', roomId);

  batch.set(messageRef, {
    text: cleanText,
    uid: user.uid,
    displayName: senderName,
    email: user.email || '',
    photoURL: user.photoURL || null,
    createdAt: serverTimestamp(),
  });

  batch.update(roomRef, {
    lastMessageAt: serverTimestamp(),
    lastMessageText: cleanText.slice(0, 120),
    lastMessageBy: senderName,
    messageCount: increment(1),
  });

  await batch.commit();
}

export async function deleteMessage(roomId, messageId) {
  assertFirestore();

  await deleteDoc(
    doc(db, 'rooms', roomId, 'messages', messageId)
  );
}
