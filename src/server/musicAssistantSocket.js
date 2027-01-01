import { musicAssistantBaseUrl } from "./musicAssistant.js";
import {
  isDashboardSpeaker,
  mapDashboardSpeakers,
  musicAssistantSocketUrl,
} from "./musicAssistantSpeakers.js";

const RECONNECT_MS = 2000;
const COMMAND_TIMEOUT_MS = 10_000;

const musicAssistantToken = () => process.env.MUSIC_ASSISTANT_TOKEN || "";

let socket = null;
let authenticated = false;
let connecting = false;
let reconnectTimer = null;
let nextMessageId = 1;
const pending = new Map();
const listeners = new Set();

let players = [];
let queues = [];
let speakers = mapDashboardSpeakers();

const emit = () => {
  speakers = mapDashboardSpeakers({ players, queues });
  listeners.forEach((listener) => listener(speakers));
};

const rejectPending = (error) => {
  pending.forEach(({ reject, timer }) => {
    clearTimeout(timer);
    reject(error);
  });
  pending.clear();
};

const scheduleReconnect = () => {
  if (reconnectTimer) return;
  reconnectTimer = setTimeout(() => {
    reconnectTimer = null;
    connectMusicAssistantSocket();
  }, RECONNECT_MS);
};

const send = (payload) => {
  if (!socket || socket.readyState !== WebSocket.OPEN) {
    throw new Error("Music Assistant websocket is not connected");
  }
  socket.send(JSON.stringify(payload));
};

const request = (command, args = {}) =>
  new Promise((resolve, reject) => {
    const messageId = `dash-${nextMessageId++}`;
    const timer = setTimeout(() => {
      pending.delete(messageId);
      reject(new Error(`Music Assistant ${command} timed out`));
    }, COMMAND_TIMEOUT_MS);
    pending.set(messageId, { resolve, reject, timer });
    try {
      send({ message_id: messageId, command, args });
    } catch (error) {
      clearTimeout(timer);
      pending.delete(messageId);
      reject(error);
    }
  });

const replaceById = (list, idKey, item) => {
  const id = item?.[idKey];
  if (!id) return list;
  const index = list.findIndex((entry) => entry?.[idKey] === id);
  if (index === -1) return [...list, item];
  const next = list.slice();
  next[index] = { ...list[index], ...item };
  return next;
};

const handleEvent = (message) => {
  const event = message?.event;
  const data = message?.data;
  const objectId = message?.object_id;

  if (event === "player_updated" && data) {
    players = replaceById(players, "player_id", data);
    emit();
    return;
  }
  if (event === "player_removed" && objectId) {
    players = players.filter((player) => player.player_id !== objectId);
    emit();
    return;
  }
  if ((event === "queue_updated" || event === "queue_added") && data) {
    queues = replaceById(queues, "queue_id", data);
    emit();
    return;
  }
  if (event === "queue_items_updated" && objectId) {
    const queue = queues.find((entry) => entry.queue_id === objectId);
    if (queue && data) {
      queues = replaceById(queues, "queue_id", { ...queue, ...data });
      emit();
    }
  }
};

const handleMessage = async (raw) => {
  const message = JSON.parse(String(raw));

  if (message.server_id) {
    send({
      message_id: "auth",
      command: "auth",
      args: { token: musicAssistantToken() },
    });
    return;
  }

  if (message.message_id === "auth") {
    if (!message.result?.authenticated) {
      throw new Error("Music Assistant websocket authentication failed");
    }
    authenticated = true;
    const [nextPlayers, nextQueues] = await Promise.all([
      request("players/all"),
      request("player_queues/all"),
    ]);
    players = Array.isArray(nextPlayers) ? nextPlayers : [];
    queues = Array.isArray(nextQueues) ? nextQueues : [];
    emit();
    return;
  }

  if (message.message_id && pending.has(message.message_id)) {
    const waiter = pending.get(message.message_id);
    pending.delete(message.message_id);
    clearTimeout(waiter.timer);
    if (message.error_code || message.error) {
      waiter.reject(
        new Error(message.details || message.error || "Music Assistant error")
      );
      return;
    }
    waiter.resolve(message.result);
    return;
  }

  if (message.event) handleEvent(message);
};

export const getDashboardSpeakers = () => speakers;

export const subscribeDashboardSpeakers = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export const sendMusicAssistantCommand = async (command, args = {}) => {
  if (!authenticated) {
    connectMusicAssistantSocket();
    const error = new Error("Music Assistant websocket is not ready");
    error.status = 503;
    throw error;
  }
  return request(command, args);
};

export const connectMusicAssistantSocket = () => {
  if (connecting || (socket && socket.readyState === WebSocket.OPEN)) {
    return;
  }
  if (!musicAssistantToken()) {
    console.warn("[music] Missing MUSIC_ASSISTANT_TOKEN; speakers stay empty");
    return;
  }

  connecting = true;
  authenticated = false;
  const url = musicAssistantSocketUrl(musicAssistantBaseUrl());
  socket = new WebSocket(url);

  socket.addEventListener("open", () => {
    connecting = false;
  });

  socket.addEventListener("message", (event) => {
    handleMessage(event.data).catch((error) => {
      console.error(
        "[music] websocket message failed:",
        error.message || error
      );
    });
  });

  socket.addEventListener("close", () => {
    connecting = false;
    authenticated = false;
    rejectPending(new Error("Music Assistant websocket closed"));
    scheduleReconnect();
  });

  socket.addEventListener("error", () => {
    connecting = false;
  });
};

export const runSpeakerCommand = async (playerId, action, value) => {
  if (!isDashboardSpeaker(playerId)) {
    const error = new Error("Unknown speaker");
    error.status = 404;
    throw error;
  }

  if (action === "play") {
    return sendMusicAssistantCommand("player_queues/play", {
      queue_id: playerId,
    });
  }
  if (action === "pause") {
    return sendMusicAssistantCommand("player_queues/pause", {
      queue_id: playerId,
    });
  }
  if (action === "play_pause") {
    return sendMusicAssistantCommand("player_queues/play_pause", {
      queue_id: playerId,
    });
  }
  if (action === "next") {
    return sendMusicAssistantCommand("player_queues/next", {
      queue_id: playerId,
    });
  }
  if (action === "previous") {
    return sendMusicAssistantCommand("player_queues/previous", {
      queue_id: playerId,
    });
  }
  if (action === "shuffle") {
    return sendMusicAssistantCommand("player_queues/shuffle", {
      queue_id: playerId,
      shuffle_enabled: Boolean(value),
    });
  }
  if (action === "repeat") {
    const repeatMode = value === "one" || value === "all" ? value : "off";
    return sendMusicAssistantCommand("player_queues/repeat", {
      queue_id: playerId,
      repeat_mode: repeatMode,
    });
  }
  if (action === "volume") {
    const volume = Math.max(0, Math.min(100, Math.round(Number(value))));
    return sendMusicAssistantCommand("players/cmd/volume_set", {
      player_id: playerId,
      volume_level: volume,
    });
  }
  if (action === "play_media") {
    return sendMusicAssistantCommand("player_queues/play_media", {
      queue_id: playerId,
      media: value?.uri || value?.media,
      ...(typeof value?.shuffle === "boolean"
        ? { shuffle: value.shuffle }
        : {}),
      ...(value?.startItem || value?.start_item
        ? { start_item: value.startItem || value.start_item }
        : {}),
    });
  }

  const error = new Error("Unknown speaker action");
  error.status = 400;
  throw error;
};
