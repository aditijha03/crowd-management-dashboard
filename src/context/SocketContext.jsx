import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { io } from 'socket.io-client';
import { API_BASE_URL } from '../api/client';
import { useAuth } from './AuthContext';
import { useSite } from './SiteContext';

const SocketContext = createContext(null);

const MAX_ALERTS = 50;
const THROTTLE_MS = 1000;

export function SocketProvider({ children }) {
  const { token, isAuthenticated } = useAuth();
  const { selectedSiteId } = useSite();

  const [socketStatus, setSocketStatus] = useState('disconnected');
  const [alerts, setAlerts] = useState([]);
  const [unreadAlertsCount, setUnreadAlertsCount] = useState(0);
  const [isAlertsDrawerOpen, setIsAlertsDrawerOpen] = useState(false);
  const [liveUpdate, setLiveUpdate] = useState(null);

  const socketRef = useRef(null);
  const selectedSiteIdRef = useRef(selectedSiteId);
  const isDrawerOpenRef = useRef(isAlertsDrawerOpen);
  const seenEventIdsRef = useRef(new Set());
  const lastLiveEmitAtRef = useRef(0);
  const pendingLiveRef = useRef(null);
  const throttleTimerRef = useRef(null);

  useEffect(() => {
    selectedSiteIdRef.current = selectedSiteId;

    // Clear site-scoped live state and alerts when site changes
    seenEventIdsRef.current.clear();
    setAlerts([]);
    setUnreadAlertsCount(0);
    setLiveUpdate(null);
    pendingLiveRef.current = null;
    if (throttleTimerRef.current) {
      clearTimeout(throttleTimerRef.current);
      throttleTimerRef.current = null;
    }
  }, [selectedSiteId]);

  useEffect(() => {
    isDrawerOpenRef.current = isAlertsDrawerOpen;
  }, [isAlertsDrawerOpen]);

  const disconnectSocket = useCallback(() => {
    if (throttleTimerRef.current) {
      clearTimeout(throttleTimerRef.current);
      throttleTimerRef.current = null;
    }
    pendingLiveRef.current = null;

    if (socketRef.current) {
      socketRef.current.removeAllListeners();
      socketRef.current.disconnect();
      socketRef.current = null;
    }
    setSocketStatus('disconnected');
  }, []);

  useEffect(() => {
    if (!isAuthenticated || !token) {
      disconnectSocket();
      return undefined;
    }

    setSocketStatus('connecting');

    const socket = io(API_BASE_URL, {
      auth: { token },
      transports: ['websocket'],
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
    });

    socketRef.current = socket;

    const handleConnect = () => {
      setSocketStatus('connected');
    };

    const handleDisconnect = () => {
      setSocketStatus('reconnecting');
    };

    const handleConnectError = () => {
      setSocketStatus('reconnecting');
    };

    const handleAlert = (payload) => {
      if (!payload || payload.siteId !== selectedSiteIdRef.current) return;

      const eventKey = payload.eventId;
      if (eventKey) {
        if (seenEventIdsRef.current.has(eventKey)) return;
        seenEventIdsRef.current.add(eventKey);
        if (seenEventIdsRef.current.size > 200) {
          const oldestKey = seenEventIdsRef.current.values().next().value;
          seenEventIdsRef.current.delete(oldestKey);
        }
      }

      setAlerts((prev) => [payload, ...prev].slice(0, MAX_ALERTS));
      if (!isDrawerOpenRef.current) {
        setUnreadAlertsCount((c) => c + 1);
      }
    };

    const handleLiveOccupancy = (payload) => {
      if (!payload || payload.siteId !== selectedSiteIdRef.current) return;

      const now = Date.now();
      const elapsed = now - lastLiveEmitAtRef.current;

      if (elapsed >= THROTTLE_MS) {
        lastLiveEmitAtRef.current = now;
        pendingLiveRef.current = null;
        setLiveUpdate(payload);
        return;
      }

      pendingLiveRef.current = payload;
      if (!throttleTimerRef.current) {
        throttleTimerRef.current = setTimeout(() => {
          throttleTimerRef.current = null;
          const pending = pendingLiveRef.current;
          pendingLiveRef.current = null;
          if (pending && pending.siteId === selectedSiteIdRef.current) {
            lastLiveEmitAtRef.current = Date.now();
            setLiveUpdate(pending);
          }
        }, THROTTLE_MS - elapsed);
      }
    };

    socket.on('connect', handleConnect);
    socket.on('disconnect', handleDisconnect);
    socket.on('connect_error', handleConnectError);
    socket.on('alert', handleAlert);
    socket.on('live_occupancy', handleLiveOccupancy);

    return () => {
      if (throttleTimerRef.current) {
        clearTimeout(throttleTimerRef.current);
        throttleTimerRef.current = null;
      }
      pendingLiveRef.current = null;
      socket.off('connect', handleConnect);
      socket.off('disconnect', handleDisconnect);
      socket.off('connect_error', handleConnectError);
      socket.off('alert', handleAlert);
      socket.off('live_occupancy', handleLiveOccupancy);
      socket.disconnect();
      if (socketRef.current === socket) {
        socketRef.current = null;
      }
    };
  }, [isAuthenticated, token, disconnectSocket]);

  const openAlertsDrawer = useCallback(() => {
    setIsAlertsDrawerOpen(true);
    setUnreadAlertsCount(0);
  }, []);

  const closeAlertsDrawer = useCallback(() => {
    setIsAlertsDrawerOpen(false);
  }, []);

  const value = useMemo(
    () => ({
      socketStatus,
      alerts,
      unreadAlertsCount,
      isAlertsDrawerOpen,
      openAlertsDrawer,
      closeAlertsDrawer,
      liveUpdate,
      disconnectSocket,
    }),
    [
      socketStatus,
      alerts,
      unreadAlertsCount,
      isAlertsDrawerOpen,
      openAlertsDrawer,
      closeAlertsDrawer,
      liveUpdate,
      disconnectSocket,
    ]
  );

  return (
    <SocketContext.Provider value={value}>{children}</SocketContext.Provider>
  );
}

export function useSocket() {
  const ctx = useContext(SocketContext);
  if (!ctx) {
    throw new Error('useSocket must be used within a SocketProvider');
  }
  return ctx;
}
