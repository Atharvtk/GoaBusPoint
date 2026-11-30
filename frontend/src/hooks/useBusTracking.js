import { useState, useCallback, useEffect, useRef } from 'react';
import { stops } from '../data/stops';

/**
 * Custom hook for bus tracking - supports both live GPS and demo simulation.
 * @returns {Object} Tracking state and control functions
 */
export function useBusTracking() {
  const [userPosition, setUserPosition] = useState(null);
  const [isLiveGps, setIsLiveGps] = useState(false);
  const [isSimulating, setIsSimulating] = useState(false);
  const [gpsError, setGpsError] = useState(null);

  const watchIdRef = useRef(null);
  const simulationIntervalRef = useRef(null);
  const currentStopIndexRef = useRef(0);

  // Ordered stops for the forward direction (Mapusa -> Casarvarnem)
  const orderedStops = stops.slice().sort((a, b) => a.sequence - b.sequence);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopTracking();
    };
  }, []);

  /**
   * Start live GPS tracking using browser Geolocation API
   */
  const startLiveGps = useCallback(() => {
    if (!navigator.geolocation) {
      setGpsError('Geolocation is not supported by your browser');
      return;
    }

    setGpsError(null);
    setIsLiveGps(true);
    setIsSimulating(false);

    // Clear any existing simulation
    if (simulationIntervalRef.current) {
      clearInterval(simulationIntervalRef.current);
      simulationIntervalRef.current = null;
    }

    const options = {
      enableHighAccuracy: true,
      timeout: 10000,
      maximumAge: 0
    };

    watchIdRef.current = navigator.geolocation.watchPosition(
      (position) => {
        setUserPosition({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          accuracy: position.coords.accuracy,
          timestamp: position.timestamp
        });
        setGpsError(null);
      },
      (error) => {
        let message = 'Unable to retrieve your location';
        if (error.code === error.PERMISSION_DENIED) {
          message = 'Location permission denied. Please enable location access in your browser settings.';
        } else if (error.code === error.TIMEOUT) {
          message = 'Location request timed out. Please try again.';
        } else if (error.code === error.POSITION_UNAVAILABLE) {
          message = 'Location information is unavailable.';
        }
        setGpsError(message);
        setIsLiveGps(false);
      },
      options
    );
  }, []);

  /**
   * Start demo simulation - moves virtual passenger along the route
   */
  const startSimulation = useCallback(() => {
    setIsSimulating(true);
    setIsLiveGps(false);
    setGpsError(null);

    // Clear any existing GPS watch
    if (watchIdRef.current) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }

    // Reset to start of route
    currentStopIndexRef.current = 0;

    // Simulate movement along the route
    simulationIntervalRef.current = setInterval(() => {
      const stop = orderedStops[currentStopIndexRef.current];
      if (stop) {
        // Add small random offset to simulate realistic GPS jitter
        const jitter = 0.0001; // ~10 meters
        setUserPosition({
          latitude: stop.latitude + (Math.random() - 0.5) * jitter * 2,
          longitude: stop.longitude + (Math.random() - 0.5) * jitter * 2,
          accuracy: 5 + Math.random() * 10,
          timestamp: Date.now(),
          simulated: true
        });
      }

      // Move to next stop
      currentStopIndexRef.current = (currentStopIndexRef.current + 1) % orderedStops.length;
    }, 3000); // Every 3 seconds
  }, [orderedStops]);

  /**
   * Stop all tracking (GPS and simulation)
   */
  const stopTracking = useCallback(() => {
    if (watchIdRef.current) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    if (simulationIntervalRef.current) {
      clearInterval(simulationIntervalRef.current);
      simulationIntervalRef.current = null;
    }
    setIsLiveGps(false);
    setIsSimulating(false);
  }, []);

  /**
   * Get current tracking status for display
   */
  const getStatus = useCallback(() => {
    if (isLiveGps) return { text: 'Live GPS Active', type: 'live' };
    if (isSimulating) return { text: 'Demo Simulation', type: 'demo' };
    return { text: 'Tracking Inactive', type: 'idle' };
  }, [isLiveGps, isSimulating]);

  return {
    // State
    userPosition,
    isLiveGps,
    isSimulating,
    gpsError,
    orderedStops,

    // Controls
    startLiveGps,
    startSimulation,
    stopTracking,
    getStatus
  };
}