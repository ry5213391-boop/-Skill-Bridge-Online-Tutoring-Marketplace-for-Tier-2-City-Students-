import React, { createContext, useContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { AuthContext } from './AuthContext';
import toast from 'react-hot-toast';

export const SocketContext = createContext();

export const SocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const { user } = useContext(AuthContext);

  useEffect(() => {
    if (user) {
      const newSocket = io('http://localhost:5000');
      setSocket(newSocket);

      newSocket.emit('register_user', user.id);

      newSocket.on('user_status_change', (users) => {
        setOnlineUsers(users);
      });

      newSocket.on('new_inapp_notification', (notif) => {
        toast.success(`${notif.title}: ${notif.message}`, { duration: 4000 });
        // Refresh notifications
        setNotifications((prev) => [
          { ...notif, createdAt: new Date(), read: false },
          ...prev
        ]);
      });

      return () => {
        newSocket.disconnect();
      };
    } else {
      if (socket) {
        socket.disconnect();
        setSocket(null);
      }
    }
  }, [user]);

  return (
    <SocketContext.Provider value={{ socket, onlineUsers, notifications, setNotifications }}>
      {children}
    </SocketContext.Provider>
  );
};
