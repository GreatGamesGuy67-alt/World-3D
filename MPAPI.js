/**
 * MPAPI.js
 * Lightweight API wrapper for World-3D Multiplayer (/mp/status & /mp/sync).
 * Provides clean helper functions for setting player identity, sending
 * player state (position, rotation, movement flags, held item), and polling.
 */
(function (global) {
  'use strict';

  const MPAPI = {
    baseUrl: 'https://greatgamesguy67alt.pythonanywhere.com',
    pollMs: 250,
    playerId:
      sessionStorage.getItem('sandbox3d_mp_pid') ||
      (() => {
        const id = 'p_' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
        sessionStorage.setItem('sandbox3d_mp_pid', id);
        return id;
      })(),
    username: localStorage.getItem('sandbox3d_mp_name') || 'Player',
    _pollTimer: null,
    _inFlight: false,

    /**
     * Configure the server URL and/or polling interval (in ms).
     */
    configure({ baseUrl, pollMs } = {}) {
      if (baseUrl) this.baseUrl = String(baseUrl).replace(/\/+$/, '');
      if (typeof pollMs === 'number' && pollMs >= 50) this.pollMs = pollMs;
      return this;
    },

    /**
     * Set and persist the player's sanitized username / nametag (max 16 chars).
     */
    setUsername(name) {
      const clean =
        String(name || '')
          .trim()
          .replace(/[^\w\s-]/g, '')
          .slice(0, 16) || 'Player';
      this.username = clean;
      localStorage.setItem('sandbox3d_mp_name', clean);
      return clean;
    },

    /**
     * Get the current player's username.
     */
    getUsername() {
      return this.username;
    },

    /**
     * Get the unique session player ID.
     */
    getPlayerId() {
      return this.playerId;
    },

    /**
     * GET /mp/status — Returns { room, count, max, full, worldTime }.
     */
    async getStatus() {
      const res = await fetch(`${this.baseUrl}/mp/status`, {
        method: 'GET',
        headers: { Accept: 'application/json' },
      });
      const data = await res.json();
      if (!res.ok) {
        const err = new Error(data.error || `HTTP ${res.status}`);
        err.status = res.status;
        err.data = data;
        throw err;
      }
      return data;
    },

    /**
     * POST /mp/sync — Low-level sender for raw state payloads.
     * Returns { room, count, max, players, worldTime }.
     */
    async sync(state = {}) {
      const payload = {
        id: this.playerId,
        name: this.username,
        ...state,
      };

      const res = await fetch(`${this.baseUrl}/mp/sync`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        const err = new Error(data.error || `HTTP ${res.status}`);
        err.status = res.status;
        err.data = data;
        throw err;
      }
      return data;
    },

    /**
     * Helper sender: formats player transform, animation flags, and held item
     * before sending to /mp/sync.
     */
    async sendPlayerState({
      x = -8,
      y = 1.66,
      z = 0,
      yaw = 0,
      pitch = 0,
      run = false,
      crouch = false,
      ground = true,
      held = '',
      flashlightOn = false,
      bandaid = false,
    } = {}) {
      return this.sync({
        x,
        y,
        z,
        yaw,
        pitch,
        run: Boolean(run),
        crouch: Boolean(crouch),
        ground: Boolean(ground),
        held: String(held || ''),
        heldItem: String(held || ''),
        flashlightOn: Boolean(flashlightOn),
        bandaid: Boolean(bandaid),
      });
    },

    /**
     * Start automatic polling loop.
     * @param {Function} getStateFn - Function returning the latest state object to send
     * @param {Function} onDataFn - Callback receiving { room, count, max, players, worldTime }
     * @param {Function} [onErrorFn] - Optional callback receiving any fetch/server error
     */
    startPolling(getStateFn, onDataFn, onErrorFn) {
      this.stopPolling();

      const tick = async () => {
        if (this._inFlight) return;
        this._inFlight = true;
        try {
          const state = typeof getStateFn === 'function' ? getStateFn() : {};
          const res = await this.sendPlayerState(state);
          if (typeof onDataFn === 'function') onDataFn(res);
        } catch (err) {
          if (typeof onErrorFn === 'function') onErrorFn(err);
        } finally {
          this._inFlight = false;
        }
      };

      tick();
      this._pollTimer = setInterval(tick, this.pollMs);
    },

    /**
     * Stop automatic polling.
     */
    stopPolling() {
      if (this._pollTimer) {
        clearInterval(this._pollTimer);
        this._pollTimer = null;
      }
    },
  };

  global.MPAPI = MPAPI;
})(window);
