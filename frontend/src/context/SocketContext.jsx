import { createContext, useContext, useEffect, useState, useRef } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext';
import toast from 'react-hot-toast';

const SocketContext = createContext({
  socket: null,
  onlineUsers: [],
  isConnected: false,
  isUserOnline: () => false,
});

export const SocketProvider = ({ children }) => {
  const auth = useAuth();
  const user = auth?.user;
  const [socket, setSocket] = useState(null);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [isConnected, setIsConnected] = useState(false);
  const socketRef = useRef(null);

  useEffect(() => {
    // Only connect if user exists
    if (!user || !user.id) {
      if (socketRef.current) {
        socketRef.current.disconnect();
        socketRef.current = null;
        setSocket(null);
        setIsConnected(false);
      }
      return;
    }

    try {
      // Create socket connection
      const newSocket = io('http://localhost:5000', {
        transports: ['websocket', 'polling'],
        reconnection: true,
        reconnectionDelay: 1000,
        reconnectionAttempts: 5,
      });

      socketRef.current = newSocket;
      setSocket(newSocket);

      newSocket.on('connect', () => {
        console.log('🔌 Connected to Socket.io server');
        setIsConnected(true);
        newSocket.emit('user-online', user.id);
      });

      newSocket.on('disconnect', () => {
        console.log('❌ Disconnected from server');
        setIsConnected(false);
      });

      newSocket.on('connect_error', (error) => {
        console.log('Socket connection error:', error.message);
        setIsConnected(false);
      });

      newSocket.on('users-online', (users) => {
        setOnlineUsers(users || []);
      });

      newSocket.on('new-notification', (notification) => {
        console.log('📨 New notification:', notification);
        
        toast.success(notification.title || 'New notification', {
          duration: 5000,
          icon: notification.icon || '🔔',
        });

        window.dispatchEvent(new CustomEvent('newNotification', { detail: notification }));
      });

      newSocket.on('new-announcement', (announcement) => {
        console.log('📢 Announcement:', announcement);
        
        toast(announcement.title || 'New announcement', {
          duration: 6000,
          icon: '📢',
        });
      });

      return () => {
        if (newSocket) {
          newSocket.disconnect();
        }
      };
    } catch (error) {
      console.error('Socket setup error:', error);
    }
  }, [user]);

  const isUserOnline = (userId) => {
    if (!userId) return false;
    return onlineUsers.includes(userId);
  };

  return (
    <SocketContext.Provider value={{ 
      socket, 
      onlineUsers, 
      isConnected,
      isUserOnline,
    }}>
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => {
  const context = useContext(SocketContext);
  if (!context) {
    return {
      socket: null,
      onlineUsers: [],
      isConnected: false,
      isUserOnline: () => false,
    };
  }
  return context;
};