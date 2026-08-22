import { SocketProvider } from '../context/SocketContext';
import AppLayout from '../components/layout/AppLayout';

export default function ChatPage() {
  return (
    <SocketProvider>
      <AppLayout />
    </SocketProvider>
  );
}
