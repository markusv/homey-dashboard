import {
  MUSIC_ASSISTANT_SPEAKERS,
  SPEAKER_LIST_ORDER,
} from "../components/Devices/Speakers/Speakers.constants.js";

export const musicAssistantSocketUrl = (baseUrl) =>
  String(baseUrl || "")
    .replace(/^http/i, "ws")
    .replace(/\/$/, "") + "/ws";

export const getDashboardSpeakerName = (playerId, fallbackName) => {
  const listed = MUSIC_ASSISTANT_SPEAKERS.find(
    (speaker) => speaker.id === playerId
  );
  return listed?.name || fallbackName || "Høyttaler";
};

export const isDashboardSpeaker = (playerId) =>
  SPEAKER_LIST_ORDER.includes(playerId);

const mediaText = (value) => {
  if (typeof value === "string") return value.trim();
  if (value && typeof value === "object" && typeof value.name === "string") {
    return value.name.trim();
  }
  return "";
};

export const mapMusicAssistantSpeaker = ({
  player,
  queue,
  fallbackName,
} = {}) => {
  const id = String(player?.player_id || queue?.queue_id || "");
  if (!id) return undefined;

  const media = player?.current_media || {};
  const currentItem = queue?.current_item || {};
  const playbackState = String(
    player?.playback_state || player?.state || queue?.state || "idle"
  );
  const volume =
    typeof player?.volume_level === "number"
      ? player.volume_level
      : typeof player?.group_volume === "number"
        ? player.group_volume
        : 0;

  return {
    id,
    name: getDashboardSpeakerName(
      id,
      player?.display_name ||
        player?.name ||
        queue?.display_name ||
        fallbackName
    ),
    available: player?.available !== false && queue?.available !== false,
    playing: playbackState === "playing",
    playbackState,
    track: mediaText(media.title) || mediaText(currentItem.name),
    artist: mediaText(media.artist),
    album: mediaText(media.album),
    imageUrl:
      media.image_url ||
      (typeof currentItem.image === "string"
        ? currentItem.image
        : currentItem.image?.path) ||
      null,
    volume,
    shuffle: Boolean(queue?.shuffle_enabled),
    repeatMode:
      queue?.repeat_mode === "one" || queue?.repeat_mode === "all"
        ? queue.repeat_mode
        : "off",
    canPlayPause: true,
    canNext: true,
    canPrev: true,
    canShuffle: true,
    canRepeat: true,
  };
};

export const mapDashboardSpeakers = ({ players = [], queues = [] } = {}) => {
  const playersById = new Map(
    (Array.isArray(players) ? players : []).map((player) => [
      player?.player_id,
      player,
    ])
  );
  const queuesById = new Map(
    (Array.isArray(queues) ? queues : []).map((queue) => [
      queue?.queue_id,
      queue,
    ])
  );

  return SPEAKER_LIST_ORDER.map((id) =>
    mapMusicAssistantSpeaker({
      player: playersById.get(id) || { player_id: id },
      queue: queuesById.get(id),
      fallbackName: getDashboardSpeakerName(id),
    })
  ).filter(Boolean);
};
