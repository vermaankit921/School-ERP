import { useSocket } from '../context/SocketContext';

const OnlineIndicator = ({ userId, size = 'sm' }) => {
  const { isUserOnline } = useSocket();
  const online = isUserOnline(userId);

  const sizeClasses = {
    xs: 'w-2 h-2',
    sm: 'w-3 h-3',
    md: 'w-4 h-4',
  };

  return (
    <span 
      className={`inline-block rounded-full ${sizeClasses[size]} ${
        online ? 'bg-green-500' : 'bg-gray-400'
      } ${online ? 'animate-pulse' : ''}`}
      title={online ? 'Online' : 'Offline'}
    />
  );
};

export default OnlineIndicator;