import { useEffect, useRef, useCallback } from 'react';

export type MusicTrack = 'home' | 'dungeon' | 'forest' | 'village' | null;

const MUSIC_TRACKS: Record<MusicTrack, string> = {
  home: '/home-bgm.mp3',
  dungeon: '/dungeon-bgm.mp3',
  forest: '/forest-bgm.mp3',
  village: '/village-bgm.mp3',
  null: '',
};

class AudioManager {
  private audio: HTMLAudioElement | null = null;
  private currentTrack: MusicTrack = null;
  private isEnabled: boolean = true;
  private volume: number = 0.6; // Default 60%
  private fadeInterval: number | null = null;

  constructor() {
    // Load settings from localStorage on initialization
    this.loadSettings();
  }

  private loadSettings() {
    try {
      const saved = localStorage.getItem('gems_music_settings');
      if (saved) {
        const settings = JSON.parse(saved);
        this.isEnabled = settings.enabled !== false; // Default to true
        this.volume = settings.volume ?? 0.6;
      }
    } catch (error) {
      console.error('Failed to load music settings:', error);
    }
  }

  private saveSettings() {
    try {
      localStorage.setItem(
        'gems_music_settings',
        JSON.stringify({
          enabled: this.isEnabled,
          volume: this.volume,
        })
      );
    } catch (error) {
      console.error('Failed to save music settings:', error);
    }
  }

  setEnabled(enabled: boolean) {
    this.isEnabled = enabled;
    this.saveSettings();
    if (!enabled) {
      this.stop();
    } else if (this.currentTrack) {
      this.play(this.currentTrack);
    }
  }

  setVolume(volume: number) {
    this.volume = Math.max(0, Math.min(1, volume));
    if (this.audio) {
      this.audio.volume = this.volume;
    }
    this.saveSettings();
  }

  getEnabled(): boolean {
    return this.isEnabled;
  }

  getVolume(): number {
    return this.volume;
  }

  private fadeOut(callback: () => void, duration: number = 500) {
    if (!this.audio) {
      callback();
      return;
    }

    const startVolume = this.audio.volume;
    const startTime = Date.now();

    if (this.fadeInterval) {
      clearInterval(this.fadeInterval);
    }

    const fade = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);

      if (this.audio) {
        this.audio.volume = startVolume * (1 - progress);
      }

      if (progress < 1) {
        this.fadeInterval = window.setTimeout(fade, 16); // ~60fps
      } else {
        callback();
        this.fadeInterval = null;
      }
    };

    fade();
  }

  private fadeIn(duration: number = 500) {
    if (!this.audio) return;

    const targetVolume = this.volume;
    this.audio.volume = 0;
    const startTime = Date.now();

    if (this.fadeInterval) {
      clearInterval(this.fadeInterval);
    }

    const fade = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);

      if (this.audio) {
        this.audio.volume = targetVolume * progress;
      }

      if (progress < 1) {
        this.fadeInterval = window.setTimeout(fade, 16);
      } else {
        this.fadeInterval = null;
      }
    };

    fade();
  }

  play(track: MusicTrack) {
    if (!track || !this.isEnabled) {
      this.stop();
      return;
    }

    // If same track is already playing, do nothing
    if (this.currentTrack === track && this.audio && !this.audio.paused) {
      return;
    }

    const trackPath = MUSIC_TRACKS[track];
    if (!trackPath) {
      return;
    }

    // Stop current track with fade out
    if (this.audio && this.currentTrack !== null) {
      this.fadeOut(() => {
        this.audio?.pause();
        this.audio = null;
        this.startNewTrack(track);
      });
    } else {
      this.startNewTrack(track);
    }
  }

  private startNewTrack(track: MusicTrack) {
    if (!track) return;

    const trackPath = MUSIC_TRACKS[track];
    if (!trackPath) return;

    this.audio = new Audio(trackPath);
    this.audio.loop = true;
    this.audio.volume = 0; // Start at 0 for fade in
    this.currentTrack = track;

    this.audio
      .play()
      .then(() => {
        this.fadeIn();
      })
      .catch((error) => {
        console.error('Error playing music:', error);
        // Some browsers require user interaction before playing audio
        // This is expected behavior
      });
  }

  stop() {
    if (this.audio) {
      this.fadeOut(() => {
        if (this.audio) {
          this.audio.pause();
          this.audio.currentTime = 0;
          this.audio = null;
        }
        this.currentTrack = null;
      });
    } else {
      this.currentTrack = null;
    }
  }

  preload() {
    // Preload all music tracks
    Object.values(MUSIC_TRACKS).forEach((trackPath) => {
      if (trackPath) {
        const audio = new Audio(trackPath);
        audio.preload = 'auto';
        audio.load();
      }
    });
  }
}

// Global audio manager instance
const audioManager = new AudioManager();

// Preload music on module load
if (typeof window !== 'undefined') {
  audioManager.preload();
}

export const useAudioManager = () => {
  const playTrack = useCallback((track: MusicTrack) => {
    audioManager.play(track);
  }, []);

  const stopMusic = useCallback(() => {
    audioManager.stop();
  }, []);

  const setMusicEnabled = useCallback((enabled: boolean) => {
    audioManager.setEnabled(enabled);
  }, []);

  const setMusicVolume = useCallback((volume: number) => {
    audioManager.setVolume(volume);
  }, []);

  const getMusicEnabled = useCallback(() => {
    return audioManager.getEnabled();
  }, []);

  const getMusicVolume = useCallback(() => {
    return audioManager.getVolume();
  }, []);

  return {
    playTrack,
    stopMusic,
    setMusicEnabled,
    setMusicVolume,
    getMusicEnabled,
    getMusicVolume,
  };
};

