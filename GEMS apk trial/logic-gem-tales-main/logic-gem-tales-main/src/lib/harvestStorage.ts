const HARVEST_STORAGE_KEY = 'gems_harvest_data';
const COOLDOWN_MINUTES = 10; // 10 minutes cooldown
const MAX_GEMS_PER_SESSION = 10;

export interface HarvestData {
  lastHarvestEndTime: number; // timestamp when last session ended (0 if never harvested)
  harvestCount: number;
  currentSessionGems: number; // gems collected in current active session (0-5)
  sessionStartTime: number; // when current session started (0 if not active)
}

export const getHarvestData = (): HarvestData => {
  try {
    const stored = localStorage.getItem(HARVEST_STORAGE_KEY);
    if (stored) {
      const data = JSON.parse(stored);
      const now = Date.now();
      const cooldownMs = COOLDOWN_MINUTES * 60 * 1000;
      
      // If cooldown has passed, reset session
      if (data.lastHarvestEndTime > 0 && (now - data.lastHarvestEndTime) >= cooldownMs) {
        return {
          ...data,
          currentSessionGems: 0,
          sessionStartTime: 0,
        };
      }
      
      return data;
    }
  } catch (error) {
    console.error('Failed to load harvest data:', error);
  }
  return {
    lastHarvestEndTime: 0,
    harvestCount: 0,
    currentSessionGems: 0,
    sessionStartTime: 0,
  };
};

export const saveHarvestData = (data: HarvestData): void => {
  try {
    localStorage.setItem(HARVEST_STORAGE_KEY, JSON.stringify(data));
  } catch (error) {
    console.error('Failed to save harvest data:', error);
  }
};

export const canHarvest = (): boolean => {
  const data = getHarvestData();
  const now = Date.now();
  const cooldownMs = COOLDOWN_MINUTES * 60 * 1000;
  
  // Check if cooldown has passed
  if (data.lastHarvestEndTime > 0 && (now - data.lastHarvestEndTime) < cooldownMs) {
    return false; // Still in cooldown
  }
  
  // Check if current session has reached max
  if (data.currentSessionGems >= MAX_GEMS_PER_SESSION) {
    return false; // Session limit reached
  }
  
  return true;
};

export const getTimeUntilNextHarvest = (): number => {
  const data = getHarvestData();
  const now = Date.now();
  const cooldownMs = COOLDOWN_MINUTES * 60 * 1000;
  
  if (data.lastHarvestEndTime === 0) {
    return 0; // Can harvest immediately
  }
  
  const timeSinceLastHarvest = now - data.lastHarvestEndTime;
  const timeRemaining = cooldownMs - timeSinceLastHarvest;
  
  return Math.max(0, timeRemaining);
};

export const startHarvestSession = (): void => {
  const data = getHarvestData();
  const now = Date.now();
  const cooldownMs = COOLDOWN_MINUTES * 60 * 1000;
  
  // Only start new session if cooldown has passed
  if (data.lastHarvestEndTime === 0 || (now - data.lastHarvestEndTime) >= cooldownMs) {
    saveHarvestData({
      ...data,
      currentSessionGems: 0,
      sessionStartTime: now,
    });
  }
};

export const addGemToSession = (amount: number): { success: boolean; newTotal: number; reachedLimit: boolean } => {
  const data = getHarvestData();
  const newTotal = data.currentSessionGems + amount;
  
  if (newTotal > MAX_GEMS_PER_SESSION) {
    // Cap at max
    const cappedTotal = MAX_GEMS_PER_SESSION;
    saveHarvestData({
      ...data,
      currentSessionGems: cappedTotal,
    });
    return {
      success: true,
      newTotal: cappedTotal,
      reachedLimit: true,
    };
  }
  
  saveHarvestData({
    ...data,
    currentSessionGems: newTotal,
  });
  
  return {
    success: true,
    newTotal,
    reachedLimit: newTotal >= MAX_GEMS_PER_SESSION,
  };
};

export const endHarvestSession = (): void => {
  const data = getHarvestData();
  saveHarvestData({
    lastHarvestEndTime: Date.now(),
    harvestCount: data.harvestCount + 1,
    currentSessionGems: 0,
    sessionStartTime: 0,
  });
};

export const getCurrentSessionGems = (): number => {
  const data = getHarvestData();
  return data.currentSessionGems || 0;
};

export const formatTimeRemaining = (ms: number): string => {
  const hours = Math.floor(ms / (60 * 60 * 1000));
  const minutes = Math.floor((ms % (60 * 60 * 1000)) / (60 * 1000));
  const seconds = Math.floor((ms % (60 * 1000)) / 1000);
  
  if (hours > 0) {
    return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  }
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
};

export const MAX_GEMS_PER_SESSION_EXPORT = MAX_GEMS_PER_SESSION;

