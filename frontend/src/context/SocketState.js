import { createContext, useContext } from 'react';

export const SocketContext = createContext({
  socket: null,
  onlineUsers: [],
  isConnected: false,
  isUserOnline: () => false,
});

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
