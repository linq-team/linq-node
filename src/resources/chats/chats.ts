// File generated from our OpenAPI spec by Stainless. See CONTRIBUTING.md for details.

import { APIResource } from '../../core/resource';
import * as Shared from '../shared';
import * as BackgroundAPI from './background';
import { Background, BackgroundSetParams } from './background';
import * as LocationAPI from './location';
import {
  GetChatLocationResponse,
  Location,
  LocationRequestResponse,
  LocationStopParams,
  StopChatLocationSharingResponse,
} from './location';
import * as MessagesAPI from './messages';
import { MessageListParams, MessageSendParams, MessageSendResponse, Messages, SentMessage } from './messages';
import * as ParticipantsAPI from './participants';
import {
  ParticipantAddParams,
  ParticipantAddResponse,
  ParticipantRemoveParams,
  ParticipantRemoveResponse,
  Participants,
} from './participants';
import * as PollsAPI from './polls';
import { Poll, PollCreateParams, PollEnvelope, Polls } from './polls';
import * as TypingAPI from './typing';
import { Typing } from './typing';
import * as ResourcesMessagesAPI from '../messages/messages';
import { APIPromise } from '../../core/api-promise';
import { ListChatsPagination, type ListChatsPaginationParams, PagePromise } from '../../core/pagination';
import { buildHeaders } from '../../internal/headers';
import { RequestOptions } from '../../internal/request-options';
import { path } from '../../internal/utils/path';

export class Chats extends APIResource {
  participants: ParticipantsAPI.Participants = new ParticipantsAPI.Participants(this._client);
  typing: TypingAPI.Typing = new TypingAPI.Typing(this._client);
  messages: MessagesAPI.Messages = new MessagesAPI.Messages(this._client);
  location: LocationAPI.Location = new LocationAPI.Location(this._client);
  polls: PollsAPI.Polls = new PollsAPI.Polls(this._client);
  background: BackgroundAPI.Background = new BackgroundAPI.Background(this._client);

  /**
   * Create a new chat with specified participants and send an initial message. The
   * initial message is required when creating a chat.
   *
   * ## Message Effects
   *
   * You can add iMessage effects to make your messages more expressive. Effects are
   * optional and can be either screen effects (full-screen animations) or bubble
   * effects (message bubble animations).
   *
   * **Screen Effects:** `confetti`, `fireworks`, `lasers`, `sparkles`,
   * `celebration`, `hearts`, `love`, `balloons`, `happy_birthday`, `echo`,
   * `spotlight`
   *
   * **Bubble Effects:** `slam`, `loud`, `gentle`, `invisible`
   *
   * Only one effect type can be applied per message.
   *
   * ## Inline Text Decorations (iMessage only)
   *
   * Use the `text_decorations` array on a text part to apply styling and animations
   * to character ranges.
   *
   * Each decoration specifies a `range: [start, end)` and exactly one of `style` or
   * `animation`.
   *
   * **Styles:** `bold`, `italic`, `strikethrough`, `underline` **Animations:**
   * `big`, `small`, `shake`, `nod`, `explode`, `ripple`, `bloom`, `jitter`
   *
   * ```json
   * {
   *   "type": "text",
   *   "value": "Hello world",
   *   "text_decorations": [
   *     { "range": [0, 5], "style": "bold" },
   *     { "range": [6, 11], "animation": "shake" }
   *   ]
   * }
   * ```
   *
   * **Note:** Style ranges (bold, italic, etc.) may overlap, but animation ranges
   * must not overlap with other animations or styles. Decorations render per
   * recipient, not per message: in a group with both iMessage and SMS/RCS
   * participants, iMessage recipients see the decorations and SMS/RCS recipients
   * receive the same message as plain text.
   *
   * ## Inline Stickers (iMessage only)
   *
   * Use the `inline_stickers` array on a text part to place stickers inside the
   * text. Each sticker replaces the characters in its `range: [start, end)` and
   * takes its image from exactly one of `url` or `attachment_id` — an image uploaded
   * with `POST /v3/attachments`.
   *
   * ```json
   * {
   *   "type": "text",
   *   "value": "Happy birthday 🎂! 🎉🎉",
   *   "inline_stickers": [
   *     {
   *       "range": [15, 17],
   *       "attachment_id": "550e8400-e29b-41d4-a716-446655440000"
   *     },
   *     {
   *       "range": [19, 21],
   *       "attachment_id": "7c9e6679-7425-40de-944b-e07fc1f90ae7"
   *     },
   *     {
   *       "range": [21, 23],
   *       "attachment_id": "7c9e6679-7425-40de-944b-e07fc1f90ae7"
   *     }
   *   ]
   * }
   * ```
   *
   * **Note:** A sticker takes the place of the characters it covers, so they are
   * hidden on iMessage: `"Sip cup"` with a sticker on `cup` reads "Sip [sticker]".
   * Those characters are what SMS and RCS recipients receive (the stickers are
   * dropped and `value` is sent as written) and what VoiceOver reads. To keep a word
   * visible, give the sticker its own placeholder: `"Sip cup 🥤"` with the range on
   * `🥤`. Up to 100 stickers and 10 different images per part; copies of one image
   * count as one.
   *
   * ## First-Message Link Restriction
   *
   * To protect sender deliverability, the **first outbound message** of a new chat
   * cannot be a link. The request is rejected with `400` (error code `1005`) when:
   *
   * - The message contains a `link` part (explicit rich-preview link), or
   * - Any `text` part contains a URL, or
   * - The `subject` contains a URL.
   *
   * This rule applies only to `POST /v3/chats`. Follow-up messages on an existing
   * chat (`POST /v3/chats/{chatId}/messages`) are not subject to this restriction.
   *
   * ## Reusing an Existing Chat
   *
   * Chats are keyed on the `from` line plus the exact set of `to` handles. Repeating
   * this request with the same `from` and `to` returns the **existing** chat and
   * sends the message into it instead of starting a second conversation.
   *
   * A group chat that has a `display_name` is excluded from that matching. To run
   * several parallel groups over the same participants, name each one with
   * `PUT /v3/chats/{chatId}` before creating the next: the following
   * `POST /v3/chats` with the same `to` then returns a new, separate `chat_id`. Two
   * other cases also produce a new chat instead of reusing one — the participant set
   * changed (a participant was added or removed), or the `from` line left the group.
   *
   * Whenever the response is a new chat, the first-message rules above apply to that
   * request: no link in the first message, and no `reply_to` or message effect. To
   * send into a chat you already know, use `POST /v3/chats/{chatId}/messages` with
   * its `chat_id`.
   *
   * @example
   * ```ts
   * const chat = await client.chats.create({
   *   from: '+12052535597',
   *   message: {
   *     parts: [
   *       {
   *         type: 'text',
   *         value: 'Hello! How can I help you today?',
   *       },
   *     ],
   *   },
   *   to: ['+12052532136'],
   * });
   * ```
   */
  create(body: ChatCreateParams, options?: RequestOptions): APIPromise<ChatCreateResponse> {
    return this._client.post('/v3/chats', { body, ...options });
  }

  /**
   * Retrieve a chat by its unique identifier.
   *
   * @example
   * ```ts
   * const chat = await client.chats.retrieve(
   *   '550e8400-e29b-41d4-a716-446655440000',
   * );
   * ```
   */
  retrieve(chatID: string, options?: RequestOptions): APIPromise<Chat> {
    return this._client.get(path`/v3/chats/${chatID}`, options);
  }

  /**
   * Update chat properties such as display name and group chat icon. Send
   * `group_chat_icon: ""` to remove the group chat icon.
   *
   * Listen for `chat.group_name_updated`, `chat.group_icon_updated`,
   * `chat.group_name_update_failed`, or `chat.group_icon_update_failed` webhook
   * events to confirm the outcome.
   *
   * @example
   * ```ts
   * const chat = await client.chats.update(
   *   '550e8400-e29b-41d4-a716-446655440000',
   *   { display_name: 'Team Discussion' },
   * );
   * ```
   */
  update(chatID: string, body: ChatUpdateParams, options?: RequestOptions): APIPromise<ChatUpdateResponse> {
    return this._client.put(path`/v3/chats/${chatID}`, { body, ...options });
  }

  /**
   * Removes your phone number from a group chat. Once you leave, you will no longer
   * receive messages from the group and all interaction endpoints (send message,
   * typing, mark read, etc.) will return 409.
   *
   * A `participant.removed` webhook will fire once the leave has been processed.
   *
   * **Supported**
   *
   * - iMessage group chats with 4 or more active participants (including yourself)
   *
   * **Not supported**
   *
   * - DM (1-on-1) chats — use the chat directly to continue the conversation
   *
   * @example
   * ```ts
   * const response = await client.chats.leaveChat(
   *   '550e8400-e29b-41d4-a716-446655440000',
   * );
   * ```
   */
  leaveChat(chatID: string, options?: RequestOptions): APIPromise<ChatLeaveChatResponse> {
    return this._client.post(path`/v3/chats/${chatID}/leave`, options);
  }

  /**
   * Retrieves a paginated list of chats for the authenticated partner.
   *
   * **Filtering:**
   *
   * - If `from` is provided, returns chats for that specific phone number
   * - If `from` is omitted, returns chats across all phone numbers owned by the
   *   partner
   * - If `to` is provided, only returns chats where the specified handle is a
   *   participant
   *
   * **Pagination:**
   *
   * - Use `limit` to control page size (default: 20, max: 100)
   * - The response includes `next_cursor` for fetching the next page
   * - When `next_cursor` is `null`, there are no more results to fetch
   * - Pass the `next_cursor` value as the `cursor` parameter for the next request
   *
   * **Example pagination flow:**
   *
   * 1. First request: `GET /v3/chats?from=%2B12223334444&limit=20`
   * 2. Response includes `next_cursor: "20"` (more results exist)
   * 3. Next request: `GET /v3/chats?from=%2B12223334444&limit=20&cursor=20`
   * 4. Response includes `next_cursor: null` (no more results)
   *
   * @example
   * ```ts
   * // Automatically fetches more pages as needed.
   * for await (const chat of client.chats.listChats()) {
   *   // ...
   * }
   * ```
   */
  listChats(
    query: ChatListChatsParams | null | undefined = {},
    options?: RequestOptions,
  ): PagePromise<ChatsListChatsPagination, Chat> {
    return this._client.getAPIList('/v3/chats', ListChatsPagination<Chat>, { query, ...options });
  }

  /**
   * Mark all messages in a chat as read.
   *
   * @example
   * ```ts
   * await client.chats.markAsRead(
   *   '182bd5e5-6e1a-4fe4-a799-aa6d9a6ab26e',
   * );
   * ```
   */
  markAsRead(chatID: string, options?: RequestOptions): APIPromise<void> {
    return this._client.post(path`/v3/chats/${chatID}/read`, {
      ...options,
      headers: buildHeaders([{ Accept: '*/*' }, options?.headers]),
    });
  }

  /**
   * Send an audio file as an **iMessage voice memo bubble** to all participants in a
   * chat. Voice memos appear with iMessage's native inline playback UI, unlike
   * regular audio attachments sent via media parts which appear as downloadable
   * files.
   *
   * **Supported audio formats:**
   *
   * - MP3 (audio/mpeg)
   * - M4A (audio/x-m4a, audio/mp4)
   * - AAC (audio/aac)
   * - CAF (audio/x-caf) - Core Audio Format
   * - WAV (audio/wav)
   * - AIFF (audio/aiff, audio/x-aiff)
   * - AMR (audio/amr)
   *
   * @example
   * ```ts
   * const response = await client.chats.sendVoicememo(
   *   'f19ee7b8-8533-4c5c-83ec-4ef8d6d1ddbd',
   *   { voice_memo_url: 'https://example.com/voice-memo.m4a' },
   * );
   * ```
   */
  sendVoicememo(
    chatID: string,
    body: ChatSendVoicememoParams,
    options?: RequestOptions,
  ): APIPromise<ChatSendVoicememoResponse> {
    return this._client.post(path`/v3/chats/${chatID}/voicememo`, { body, ...options });
  }

  /**
   * Share your contact information (Name and Photo Sharing) with a chat.
   *
   * **Note:** A contact card must be configured before sharing. You can set up your
   * contact card via the [Contact Card API](#tag/Contact-Card) or on the
   * [Linq dashboard](https://dashboard.linqapp.com/contact-cards). If the sending
   * line has no active contact card, the request is rejected with `404` (error code
   * `2012`, "Contact card not found").
   *
   * On an RCS line the card is sent into the chat as a `.vcf` contact attachment, an
   * ordinary outbound message that produces the usual message webhooks.
   *
   * Rate limited per chat: at most 1 share per chat every 5 minutes.
   *
   * @example
   * ```ts
   * await client.chats.shareContactCard(
   *   '182bd5e5-6e1a-4fe4-a799-aa6d9a6ab26e',
   * );
   * ```
   */
  shareContactCard(chatID: string, options?: RequestOptions): APIPromise<void> {
    return this._client.post(path`/v3/chats/${chatID}/share_contact_card`, {
      ...options,
      headers: buildHeaders([{ Accept: '*/*' }, options?.headers]),
    });
  }
}

export type ChatsListChatsPagination = ListChatsPagination<Chat>;

export interface Chat {
  /**
   * Unique identifier for the chat
   */
  id: string;

  /**
   * When the chat was created
   */
  created_at: string;

  /**
   * Display name for the chat. Defaults to a comma-separated list of recipient
   * handles. Can be updated for group chats.
   */
  display_name: string | null;

  /**
   * List of chat participants with full handle details. Always contains at least two
   * handles (your phone number and the other participant).
   */
  handles: Array<Shared.ChatHandle>;

  /**
   * **[BETA]** Current health for a chat. Always present — chats start at `HEALTHY`
   * and may shift based on engagement and delivery signals on the conversation. Many
   * `AT_RISK` or `CRITICAL` chats on a single line increase the risk of line
   * flagging.
   *
   * Switch on `status` to surface chat and line health in your UI — the enum is the
   * long-term contract. Each status carries a `doc_url` that deep-links to the
   * relevant section of the Chat Health guide. To gate a send, act on the response
   * rather than the status: a `403` is the authoritative answer.
   *
   * See the [Chat Health guide](/channel/imessage/guides/chats/chat-health) for what
   * each status means and how to react.
   */
  health_status: Chat.HealthStatus;

  /**
   * @deprecated is_archived is no longer a useful signal
   */
  is_archived: boolean;

  /**
   * Whether this is a group chat
   */
  is_group: boolean;

  /**
   * When the chat was last updated
   */
  updated_at: string;

  /**
   * URL of the group chat icon. Only set for group chats that have an icon; `null`
   * otherwise.
   */
  group_chat_icon?: string | null;

  /**
   * Messaging service type. Where this names the transport a message used, it is
   * per-message: a chat's own `service` can differ from a message in it, and Apple
   * can downgrade an individual message.
   */
  service?: Shared.ServiceType | null;
}

export namespace Chat {
  /**
   * **[BETA]** Current health for a chat. Always present — chats start at `HEALTHY`
   * and may shift based on engagement and delivery signals on the conversation. Many
   * `AT_RISK` or `CRITICAL` chats on a single line increase the risk of line
   * flagging.
   *
   * Switch on `status` to surface chat and line health in your UI — the enum is the
   * long-term contract. Each status carries a `doc_url` that deep-links to the
   * relevant section of the Chat Health guide. To gate a send, act on the response
   * rather than the status: a `403` is the authoritative answer.
   *
   * See the [Chat Health guide](/channel/imessage/guides/chats/chat-health) for what
   * each status means and how to react.
   */
  export interface HealthStatus {
    /**
     * Deep-link to the relevant section of the Chat Health guide for this status.
     */
    doc_url: string;

    /**
     * Current health bucket for the chat. See the
     * [Chat Health guide](/channel/imessage/guides/chats/chat-health) for what each
     * value means and how to react. `doc_url` deep-links to the relevant section.
     *
     * `OPTED_OUT` — the recipient sent `STOP`, `UNSUBSCRIBE`, `OPTOUT`, `CANCEL`,
     * `END`, or `QUIT`. The keyword must be the whole trimmed message, never part of a
     * longer one: `STOP` counts, `please stop` does not. Most keywords must match
     * exactly, including case. `OPT OUT` is the exception — it matches in any casing,
     * with or without the space or a hyphen, so `opt out`, `Opt-Out` and `optout` all
     * count. It clears as soon as they reply again: any later message from them that
     * is not itself an opt-out keyword opts them back in immediately — a reply in any
     * conversation with you counts, the same way the block does.
     *
     * `OPTED_OUT` marks only the conversation the keyword arrived in. The block below
     * is wider than the mark, so a conversation still reading `HEALTHY` can be blocked
     * as well — gate on the `403`, not on the status. Group threads are never marked
     * and are never blocked.
     *
     * Linq enforces this: while a recipient is opted out, every send to them is
     * rejected with `403` (error code `2024`) before the message is queued, across
     * every chat and every line on your account. Nothing is delivered, including a
     * final courtesy message — to send one, set `override_optout: true` on that single
     * request.
     */
    status: 'HEALTHY' | 'AT_RISK' | 'CRITICAL' | 'OPTED_OUT';

    /**
     * When this status last changed.
     */
    updated_at: string;
  }
}

/**
 * A sticker image placed inside the text of a part, replacing the characters in
 * `range`. Provide exactly one of `url` or `attachment_id`.
 */
export interface InlineSticker {
  /**
   * Character range `[start, end)` in the `value` string that the sticker replaces.
   * `start` is inclusive, `end` is exclusive. Those characters are hidden on
   * iMessage and sent as written on SMS and RCS. _Characters are measured as UTF-16
   * code units. Most characters count as 1; some emoji count as 2._
   */
  range: Array<number>;

  /**
   * Reference to a sticker image pre-uploaded via `POST /v3/attachments`.
   *
   * Exactly one of `url` or `attachment_id` is required.
   */
  attachment_id?: string;

  /**
   * Linq attachment URL of the sticker image — the `download_url` returned by
   * `POST /v3/attachments`.
   *
   * The image must already be stored with us. To use an image from elsewhere, upload
   * it with `POST /v3/attachments` first and pass `attachment_id`.
   *
   * Exactly one of `url` or `attachment_id` is required.
   */
  url?: string;
}

export interface LinkPart {
  /**
   * Indicates this is a rich link preview part
   */
  type: 'link';

  /**
   * URL to send with a rich link preview. The recipient will see an inline card with
   * the page's title, description, and preview image (when available).
   *
   * A `link` part must be the **only** part in the message. To send a URL as plain
   * text (no preview card), use a `text` part instead.
   */
  value: string;
}

export interface MediaPart {
  /**
   * Indicates this is a media attachment part
   */
  type: 'media';

  /**
   * Reference to a file pre-uploaded via `POST /v3/attachments` (optional). The file
   * is already stored, so sends using this ID skip the download step — useful when
   * sending the same file to many recipients.
   *
   * Either `url` or `attachment_id` must be provided, but not both.
   */
  attachment_id?: string;

  /**
   * Send this image as a **sticker** rather than a photo. The recipient can peel it
   * off and place it on any message in the conversation, and it renders without a
   * bubble.
   *
   * An ordinary photo is cut out automatically — the subject is lifted from its
   * background. An image that has already been cut out is sent as-is. If no subject
   * can be found, the image sends as an ordinary photo.
   *
   * A GIF with a transparent background sends as an animated sticker, in the shape
   * of the file. A GIF with a solid background has its subject cut out and sends as
   * a still; if no subject is found, it sends as-is.
   *
   * **iMessage only.** On SMS/RCS the flag is ignored and the image sends as a
   * photo.
   *
   * Stickers can be combined with a `text` part in the same message; the text
   * arrives as its own bubble. To place a sticker _onto_ an existing message
   * instead, use `POST /v3/messages/{messageId}/reactions` with `type: "sticker"`.
   */
  sticker?: boolean;

  /**
   * Any publicly accessible HTTPS URL to the media file. The server downloads and
   * sends the file automatically — no pre-upload step required.
   *
   * **Size limit:** 10MB maximum for URL-based downloads. For larger files (up to
   * 100MB), use the pre-upload flow: `POST /v3/attachments` to get a presigned URL,
   * upload directly, then reference by `attachment_id`.
   *
   * **Requirements:**
   *
   * - URL must use HTTPS
   * - File content must be a supported format (the server validates the actual file
   *   content)
   *
   * **Supported formats:**
   *
   * - Images: .jpg, .jpeg, .png, .gif, .heic, .heif, .tif, .tiff, .bmp
   * - Videos: .mp4, .mov, .m4v, .mpeg, .mpg, .3gp
   * - Audio: .m4a, .mp3, .aac, .caf, .wav, .aiff, .amr
   * - Documents: .pdf, .txt, .rtf, .csv, .doc, .docx, .xls, .xlsx, .ppt, .pptx,
   *   .pages, .numbers, .key, .epub, .zip, .html, .htm
   * - Contact & Calendar: .vcf, .ics
   *
   * **Tip:** Audio sent here appears as a regular file attachment. To send audio as
   * an iMessage voice memo bubble (with inline playback), use
   * `/v3/chats/{chatId}/voicememo`. For repeated sends of the same file, use
   * `attachment_id` to avoid redundant downloads.
   *
   * Either `url` or `attachment_id` must be provided, but not both.
   */
  url?: string;
}

/**
 * Message content container. Groups all message-related fields together,
 * separating the "what" (message content) from the "where" (routing fields like
 * from/to).
 *
 * A message carries EITHER `parts` — text and attachments, which compose into one
 * bubble — or a single `experience` invocation, which renders an experience inside
 * Linq's iMessage app. Never both: an app card is the whole message (Apple's
 * `MSMessage` cannot coexist with text), so copy and a card are two sends, not
 * one.
 */
export interface MessageContent {
  /**
   * iMessage effect to apply to this message (screen or bubble effect)
   */
  effect?: ResourcesMessagesAPI.MessageEffect;

  /**
   * Invokes an action on an experience — a third party that renders inside Linq's
   * iMessage app. Linq resolves the recipient's connection, mints any session the
   * action needs, composes the card and sends it; none of that is visible to you.
   *
   * Call `GET /v3/experiences/{experience}` for the actions you may invoke and the
   * fields each accepts.
   */
  experience?: MessageContent.Experience;

  /**
   * Supported for backward compatibility. Use the `Idempotency-Key` header in new
   * code. If both are set, this key is used.
   *
   * Prevents duplicate sends of the same message. Reusing the key of a message that
   * failed sends it again. Reusing a key whose message was deleted — or was an
   * ephemeral message that has since expired — returns 404; the message is never
   * resent.
   */
  idempotency_key?: string;

  /**
   * Array of message parts. Each part can be text, media, or link. Parts are
   * displayed in order. Text and media can be mixed freely, but a `link` part must
   * be the only part in the message.
   *
   * **Rich Link Previews:**
   *
   * - Use a `link` part to send a URL with a rich preview card
   * - A `link` part must be the **only** part in the message
   * - To send a URL as plain text (no preview), use a `text` part instead
   *
   * **App Clip Payment Cards:**
   *
   * - Use an `app_clip` part to send a Linq checkout link as an Apple Pay App Clip
   *   card (the payment preview with the Open button)
   * - An `app_clip` part must be the **only** part in the message
   * - iMessage-only: unlike `link`, it never downgrades to SMS/RCS — the send fails
   *   instead of delivering a bare URL
   *
   * **Supported Media:**
   *
   * - Images: .jpg, .jpeg, .png, .gif, .heic, .heif, .tif, .tiff, .bmp
   * - Videos: .mp4, .mov, .m4v, .mpeg, .mpg, .3gp
   * - Audio: .m4a, .mp3, .aac, .caf, .wav, .aiff, .amr
   * - Documents: .pdf, .txt, .rtf, .csv, .doc, .docx, .xls, .xlsx, .ppt, .pptx,
   *   .pages, .numbers, .key, .epub, .zip, .html, .htm
   * - Contact & Calendar: .vcf, .ics
   *
   * **Audio:**
   *
   * - Audio files (.m4a, .mp3, .aac, .caf, .wav, .aiff, .amr) are fully supported as
   *   media parts
   * - To send audio as an **iMessage voice memo bubble** (inline playback UI), use
   *   the dedicated `/v3/chats/{chatId}/voicememo` endpoint instead
   *
   * **Media over SMS/RCS:**
   *
   * - A message with media and any other part reaches the recipient as one message
   *   per part, in order. Text is its own message.
   * - It stays one message to you: `message.sent`, `message.delivered` and
   *   `message.read` each cover every part, and `message.delivered` means every part
   *   arrived.
   * - Each part goes out once the one before it arrives, so `message.delivered` can
   *   come several seconds after `message.sent`.
   * - A message you send to the chat right after one with media waits until the
   *   media arrives, for up to 15 seconds. After several large photos it can still
   *   land between them.
   * - If a part fails, `message.failed` can come after `message.sent`, and the parts
   *   before it may already have arrived. Retry with the same idempotency key to
   *   send only the rest; a new key sends every part again.
   * - A failed message whose parts arrive later can still get `message.delivered`.
   * - A reaction or reply to one part returns `409` until that part has gone out.
   *   Retry after `message.delivered` (in a group chat, a few seconds after
   *   `message.sent`).
   *
   * **Validation Rules:**
   *
   * - A `link` part must be the **only** part in the message. It cannot be combined
   *   with text or media parts.
   * - An `app_clip` part must be the **only** part in the message. Its `value` must
   *   be a Linq checkout link (e.g. from `POST /v3/payment_requests`); any other URL
   *   is rejected.
   * - Consecutive text parts are not allowed. Text parts must be separated by media
   *   parts. For example, [text, text] is invalid, but [text, media, text] is valid.
   * - Maximum of **100 parts** total.
   * - Media parts using a public `url` (downloaded by the server on send) are capped
   *   at **40**. Parts using `attachment_id` or presigned URLs are exempt from this
   *   sub-limit. For bulk media sends exceeding 40 files, pre-upload via
   *   `POST /v3/attachments` and reference by `attachment_id` or `download_url`.
   */
  parts?: Array<
    TextPart | MediaPart | LinkPart | MessageContent.IMessageAppPart | MessageContent.AppClipPart
  >;

  /**
   * @deprecated Messaging service type. Where this names the transport a message
   * used, it is per-message: a chat's own `service` can differ from a message in it,
   * and Apple can downgrade an individual message.
   */
  preferred_service?: Shared.ServiceType;

  /**
   * Reply to another message to create a threaded conversation
   */
  reply_to?: ResourcesMessagesAPI.ReplyTo;

  /**
   * Optional subject line, shown in bold above the message text. Supported on
   * iMessage and MMS only; SMS has no subject, so it is sent as MMS. **RCS does not
   * support a subject**: on RCS it is merged into the text as its first line, not
   * shown as a subject. Requires at least one `text` part; a subject with only media
   * is rejected with `400`.
   */
  subject?: string;
}

export namespace MessageContent {
  /**
   * Invokes an action on an experience — a third party that renders inside Linq's
   * iMessage app. Linq resolves the recipient's connection, mints any session the
   * action needs, composes the card and sends it; none of that is visible to you.
   *
   * Call `GET /v3/experiences/{experience}` for the actions you may invoke and the
   * fields each accepts.
   */
  export interface Experience {
    /**
     * Which of its actions, e.g. `attach_card`.
     */
    action: string;

    /**
     * The experience to invoke, e.g. `agentcard` or `agentpay`.
     */
    name: string;

    /**
     * Values for the fields this action exposes. Keys are exactly the field names
     * listed for the action — no mapping, no nesting.
     *
     * Display copy only, except a `url`-type field — that value sets the destination,
     * and must be an absolute `https` URL.
     *
     * Some fields are read rather than sent: `agentpay`'s `request_payment` takes only
     * a `checkout_url` and resolves the amount and reason from that payment request
     * itself, so the card cannot state a figure the checkout will not charge.
     */
    params?: { [key: string]: unknown };
  }

  /**
   * An iMessage app card, backed by a Messages app extension. iMessage only — an
   * `imessage_app` part must be the **only** part in the message and is never
   * delivered over SMS/RCS. See the IMessageAppServiceUnsupported (2018) and
   * RecipientUnsupportedMessageType (4005) error codes.
   */
  export interface IMessageAppPart {
    /**
     * Identifies the iMessage app (Messages app extension) that backs the card.
     */
    app: IMessageAppPart.App;

    /**
     * Visible layout of the card. At least one of `caption`, `subcaption`,
     * `trailing_caption`, `trailing_subcaption`, or `image_url` must be set, otherwise
     * the card renders as an empty bubble.
     *
     * `image_url` displays a preview image at the top of the card. The image renders
     * on the recipient's card whether or not they have your app installed. The small
     * icon beside the caption is the app's own icon and is not settable here.
     *
     * `* Note - requires a trusted chat w/ inbound activity`
     *
     * `image_title` and `image_subtitle` render as text overlaid on the image (title
     * bold, subtitle beneath it). They only appear when `image_url` is set — without
     * an image there is nothing to overlay — so setting either without `image_url` is
     * rejected.
     */
    layout: IMessageAppPart.Layout;

    /**
     * Indicates this is an iMessage app card part.
     */
    type: 'imessage_app';

    /**
     * Text shown on surfaces that cannot render the card (notifications, lock screen).
     * Defaults to the caption when omitted.
     */
    fallback_text?: string;

    /**
     * Whether the card renders as your app's interactive balloon for recipients who
     * have your iMessage app installed. `true` (default) lets your installed extension
     * draw its live, interactive view for those recipients; everyone else sees the
     * static card built from `layout`. `false` always shows the static `layout` card,
     * even to recipients who have the app installed. Recipients without your app
     * always see the static card regardless of this flag.
     */
    interactive?: boolean;

    /**
     * URL the recipient's app opens when they tap the card. Either an absolute
     * `https://` URL (capped at 2048 characters) or a `data:` URL carrying inline app
     * state, e.g. a game's encoded state (capped at 16384 characters).
     */
    url?: string;
  }

  export namespace IMessageAppPart {
    /**
     * Identifies the iMessage app (Messages app extension) that backs the card.
     */
    export interface App {
      /**
       * Bundle identifier of the Messages app extension. Must not contain `:`.
       */
      bundle_id: string;

      /**
       * Display name of the app, shown by Messages' fallback UI.
       */
      name: string;

      /**
       * The app's 10-character uppercase alphanumeric team identifier.
       */
      team_id: string;

      /**
       * The owning app's App Store id (optional). When set, recipients without the
       * iMessage app installed see a "Get the app" affordance.
       */
      app_store_id?: number;
    }

    /**
     * Visible layout of the card. At least one of `caption`, `subcaption`,
     * `trailing_caption`, `trailing_subcaption`, or `image_url` must be set, otherwise
     * the card renders as an empty bubble.
     *
     * `image_url` displays a preview image at the top of the card. The image renders
     * on the recipient's card whether or not they have your app installed. The small
     * icon beside the caption is the app's own icon and is not settable here.
     *
     * `* Note - requires a trusted chat w/ inbound activity`
     *
     * `image_title` and `image_subtitle` render as text overlaid on the image (title
     * bold, subtitle beneath it). They only appear when `image_url` is set — without
     * an image there is nothing to overlay — so setting either without `image_url` is
     * rejected.
     */
    export interface Layout {
      /**
       * Primary label, top-left and bold.
       */
      caption?: string;

      /**
       * Text shown below `image_title`, overlaid on the card image. Requires
       * `image_url`.
       */
      image_subtitle?: string;

      /**
       * Bold text overlaid on the card image. Requires `image_url` (rejected without
       * it).
       */
      image_title?: string;

      /**
       * URL of an image (JPEG, PNG, HEIF, or WebP) to display as the card's preview
       * image; an unreachable or non-image URL returns a validation error. Renders for
       * all recipients regardless of whether they have the app. Note - requires a
       * trusted chat w/ inbound activity. In responses, this is the re-hosted
       * `cdn.linqapp.com` copy of the image you supplied, not your original URL.
       */
      image_url?: string;

      /**
       * Secondary label, below `caption` on the left.
       */
      subcaption?: string;

      /**
       * Label shown top-right.
       */
      trailing_caption?: string;

      /**
       * Label shown below `trailing_caption`, on the right.
       */
      trailing_subcaption?: string;
    }
  }

  /**
   * Sends a **registered App Clip** — not only Linq's Apple Pay checkout, but any
   * partner's own App Clip. `caption` is optional.
   *
   * An `app_clip` part must be the **only** part in the message.
   *
   * **iMessage only**, and it never downgrades. A `service_preference` of `sms` or
   * `rcs` is rejected (`AppClipServiceUnsupported`, 2028). A recipient who can't
   * receive it fails the send rather than being sent a plain link in its place.
   */
  export interface AppClipPart {
    /**
     * Indicates this is an App Clip card
     */
    type: 'app_clip';

    /**
     * An https link whose page is a registered App Clip — Linq's checkout link (e.g.
     * the `checkout_url` from `POST /v3/payment_requests`) or a partner's own App Clip
     * URL. A URL that doesn't resolve to a sendable App Clip page is rejected.
     */
    value: string;

    /**
     * Optional caption for the card's **Open** button row. Omit it and the card uses
     * the App Clip's own default (`Tap open`). Set it to override that with your own
     * short call to action.
     */
    caption?: string;
  }
}

export interface TextPart {
  /**
   * Indicates this is a text message part
   */
  type: 'text';

  /**
   * The text content of the message. This value is sent as-is with no parsing or
   * transformation — Markdown syntax will be delivered as plain text. Use
   * `text_decorations` to apply inline formatting and animations (iMessage only).
   */
  value: string;

  /**
   * Optional stickers placed inside the text, in the line with the words (iMessage
   * only).
   *
   * Each sticker replaces the characters in its `range` `[start, end)` of `value`,
   * and takes its image from exactly one of `url` or `attachment_id` — an image
   * uploaded with `POST /v3/attachments`. The characters a sticker covers are hidden
   * on iMessage and are what SMS and RCS recipients receive and VoiceOver reads, so
   * cover something that stands in for the sticker (`"🎂"`, `"[cake]"`). To keep a
   * word visible, give the sticker its own placeholder: `"Sip cup 🥤"` with the
   * range on `🥤`.
   *
   * Up to 100 stickers and 10 different images per part. Copies of one image count
   * as one: twenty copies of one sticker use one of the 10. An animated image
   * arrives as a still.
   *
   * Stickers cannot overlap each other or a `text_decorations` range, cannot split a
   * character, and cannot be combined with `mention`.
   *
   * _Characters are measured as UTF-16 code units. Most characters count as 1; some
   * emoji count as 2._
   *
   * **Note:** on SMS and RCS the stickers are dropped and `value` is sent as plain
   * text.
   */
  inline_stickers?: Array<InlineSticker>;

  /**
   * Mention a chat participant. Group chats only — sending a mention to a direct
   * chat is rejected with `409` / `2023`. The chat's service is not a constraint: a
   * mention is accepted in any group, including one with SMS/RCS participants.
   *
   * Set to their handle — E.164 phone number or Apple ID email. `value` is the
   * display text; use the bare name (`"Juan"`, not `"@Juan"`). By default the entire
   * `value` renders as the mention; use `mention_range` to highlight only part of
   * it.
   *
   * Rendering is per recipient, not per message. iMessage recipients see the mention
   * highlighted and are notified even if they have muted the chat. SMS and RCS
   * recipients receive the same message as plain text — no highlight, and no mute
   * override. One send, two experiences.
   *
   * A mention part can also carry `text_decorations` (e.g. the mention on `"Kevin"`
   * and bold on `"today"` in `"Kevin, the report is due today"`). A decoration
   * cannot overlap the mention, which is `mention_range` or the entire `value`
   * without it; iMessage drops the mention under a decoration. It cannot be combined
   * with `inline_stickers`.
   */
  mention?: string;

  /**
   * Optional character range `[start, end)` in `value` that renders as the `mention`
   * highlight (e.g. just the name in `"Hey Kevin, can you look at this?"`). Requires
   * `mention`. Without it, the entire `value` is highlighted. `start` is inclusive,
   * `end` is exclusive. _Characters are measured as UTF-16 code units. Most
   * characters count as 1; some emoji count as 2._
   *
   * Applies to iMessage recipients only, matching `mention` — SMS and RCS recipients
   * receive the text with no highlight.
   */
  mention_range?: Array<number>;

  /**
   * Optional array of text decorations applied to character ranges in the `value`
   * field (iMessage only).
   *
   * Each decoration specifies a character range `[start, end)` and exactly one of
   * `style` or `animation`.
   *
   * **Styles:** `bold`, `italic`, `strikethrough`, `underline` **Animations:**
   * `big`, `small`, `shake`, `nod`, `explode`, `ripple`, `bloom`, `jitter`
   *
   * Style ranges may overlap (e.g. bold + italic on the same text), but animation
   * ranges must not overlap with other animations or styles.
   *
   * _Characters are measured as UTF-16 code units. Most characters count as 1; some
   * emoji count as 2._
   *
   * **Note:** decorations render per recipient, not per message. In a group
   * containing both iMessage and SMS/RCS participants, iMessage recipients see the
   * decorations and SMS/RCS recipients receive the same message as plain text.
   */
  text_decorations?: Array<Shared.TextDecoration>;
}

/**
 * Response for creating a new chat with an initial message
 */
export interface ChatCreateResponse {
  chat: ChatCreateResponse.Chat;
}

export namespace ChatCreateResponse {
  export interface Chat {
    /**
     * Unique identifier for the created chat (UUID)
     */
    id: string;

    /**
     * Display name for the chat. Defaults to a comma-separated list of recipient
     * handles. Can be updated for group chats.
     */
    display_name: string | null;

    /**
     * List of participants in the chat. Always contains at least two handles (your
     * phone number and the other participant).
     */
    handles: Array<Shared.ChatHandle>;

    /**
     * **[BETA]** Current health for a chat. Always present — chats start at `HEALTHY`
     * and may shift based on engagement and delivery signals on the conversation. Many
     * `AT_RISK` or `CRITICAL` chats on a single line increase the risk of line
     * flagging.
     *
     * Switch on `status` to surface chat and line health in your UI — the enum is the
     * long-term contract. Each status carries a `doc_url` that deep-links to the
     * relevant section of the Chat Health guide. To gate a send, act on the response
     * rather than the status: a `403` is the authoritative answer.
     *
     * See the [Chat Health guide](/channel/imessage/guides/chats/chat-health) for what
     * each status means and how to react.
     */
    health_status: Chat.HealthStatus;

    /**
     * Whether this is a group chat
     */
    is_group: boolean;

    /**
     * A message that was sent (used in CreateChat and SendMessage responses)
     */
    message: MessagesAPI.SentMessage;

    /**
     * Messaging service type. Where this names the transport a message used, it is
     * per-message: a chat's own `service` can differ from a message in it, and Apple
     * can downgrade an individual message.
     */
    service: Shared.ServiceType;
  }

  export namespace Chat {
    /**
     * **[BETA]** Current health for a chat. Always present — chats start at `HEALTHY`
     * and may shift based on engagement and delivery signals on the conversation. Many
     * `AT_RISK` or `CRITICAL` chats on a single line increase the risk of line
     * flagging.
     *
     * Switch on `status` to surface chat and line health in your UI — the enum is the
     * long-term contract. Each status carries a `doc_url` that deep-links to the
     * relevant section of the Chat Health guide. To gate a send, act on the response
     * rather than the status: a `403` is the authoritative answer.
     *
     * See the [Chat Health guide](/channel/imessage/guides/chats/chat-health) for what
     * each status means and how to react.
     */
    export interface HealthStatus {
      /**
       * Deep-link to the relevant section of the Chat Health guide for this status.
       */
      doc_url: string;

      /**
       * Current health bucket for the chat. See the
       * [Chat Health guide](/channel/imessage/guides/chats/chat-health) for what each
       * value means and how to react. `doc_url` deep-links to the relevant section.
       *
       * `OPTED_OUT` — the recipient sent `STOP`, `UNSUBSCRIBE`, `OPTOUT`, `CANCEL`,
       * `END`, or `QUIT`. The keyword must be the whole trimmed message, never part of a
       * longer one: `STOP` counts, `please stop` does not. Most keywords must match
       * exactly, including case. `OPT OUT` is the exception — it matches in any casing,
       * with or without the space or a hyphen, so `opt out`, `Opt-Out` and `optout` all
       * count. It clears as soon as they reply again: any later message from them that
       * is not itself an opt-out keyword opts them back in immediately — a reply in any
       * conversation with you counts, the same way the block does.
       *
       * `OPTED_OUT` marks only the conversation the keyword arrived in. The block below
       * is wider than the mark, so a conversation still reading `HEALTHY` can be blocked
       * as well — gate on the `403`, not on the status. Group threads are never marked
       * and are never blocked.
       *
       * Linq enforces this: while a recipient is opted out, every send to them is
       * rejected with `403` (error code `2024`) before the message is queued, across
       * every chat and every line on your account. Nothing is delivered, including a
       * final courtesy message — to send one, set `override_optout: true` on that single
       * request.
       */
      status: 'HEALTHY' | 'AT_RISK' | 'CRITICAL' | 'OPTED_OUT';

      /**
       * When this status last changed.
       */
      updated_at: string;
    }
  }
}

export interface ChatUpdateResponse {
  chat_id?: string;

  status?: string;
}

export interface ChatLeaveChatResponse {
  message?: string;

  status?: string;

  trace_id?: string;
}

/**
 * Response for sending a voice memo to a chat
 */
export interface ChatSendVoicememoResponse {
  voice_memo: ChatSendVoicememoResponse.VoiceMemo;
}

export namespace ChatSendVoicememoResponse {
  export interface VoiceMemo {
    /**
     * Message identifier
     */
    id: string;

    chat: VoiceMemo.Chat;

    /**
     * When the voice memo was created
     */
    created_at: string;

    /**
     * Sender phone number
     */
    from: string;

    /**
     * Current delivery status
     */
    status: string;

    /**
     * Recipient handles (phone numbers or email addresses)
     */
    to: Array<string>;

    voice_memo: VoiceMemo.VoiceMemo;

    /**
     * Messaging service type. Where this names the transport a message used, it is
     * per-message: a chat's own `service` can differ from a message in it, and Apple
     * can downgrade an individual message.
     */
    service?: Shared.ServiceType | null;
  }

  export namespace VoiceMemo {
    export interface Chat {
      /**
       * Chat identifier
       */
      id: string;

      /**
       * Chat participants
       */
      handles: Array<Shared.ChatHandle>;

      /**
       * Whether the chat is active
       */
      is_active: boolean;

      /**
       * Whether this is a group chat
       */
      is_group: boolean;

      /**
       * Messaging service type. Where this names the transport a message used, it is
       * per-message: a chat's own `service` can differ from a message in it, and Apple
       * can downgrade an individual message.
       */
      service: Shared.ServiceType;
    }

    export interface VoiceMemo {
      /**
       * Attachment identifier
       */
      id: string;

      /**
       * Original filename
       */
      filename: string;

      /**
       * Audio MIME type
       */
      mime_type: string;

      /**
       * File size in bytes
       */
      size_bytes: number;

      /**
       * CDN URL for downloading the voice memo
       */
      url: string;

      /**
       * Duration in milliseconds
       */
      duration_ms?: number | null;
    }
  }
}

export interface ChatCreateParams {
  /**
   * Sender phone number in E.164 format. Must be a phone number that the
   * authenticated partner has permission to send from.
   */
  from: string;

  /**
   * Message content container. Groups all message-related fields together,
   * separating the "what" (message content) from the "where" (routing fields like
   * from/to).
   *
   * A message carries EITHER `parts` — text and attachments, which compose into one
   * bubble — or a single `experience` invocation, which renders an experience inside
   * Linq's iMessage app. Never both: an app card is the whole message (Apple's
   * `MSMessage` cannot coexist with text), so copy and a card are two sends, not
   * one.
   */
  message: MessageContent;

  /**
   * Array of recipient handles (phone numbers in E.164 format or email addresses).
   * For individual chats, provide one recipient. For group chats, provide multiple.
   */
  to: Array<string>;

  /**
   * iMessage only. If the recipient has Do Not Disturb or another Focus on and the
   * message is delivered silently, alert them anyway (iMessage's "Notify Anyway").
   * Best effort: ignored for SMS and RCS, and a no-op when the recipient was already
   * notified.
   */
  force_notify?: boolean;

  /**
   * Send even though the recipient asked you to stop (`403`, error code `2024`).
   * Applies to this request only: the opt-out stays in place, so the next send
   * without this flag is rejected again. Every override is recorded against your API
   * key.
   */
  override_optout?: boolean;
}

export interface ChatUpdateParams {
  /**
   * New display name for the chat (group chats only)
   */
  display_name?: string;

  /**
   * URL of an image to set as the group chat icon (group chats only). Send an empty
   * string (`""`) to remove the current icon. The removal is confirmed by a
   * `chat.group_icon_updated` webhook with a null `new_value`.
   */
  group_chat_icon?: string;
}

export interface ChatListChatsParams extends ListChatsPaginationParams {
  /**
   * Phone number to filter chats by. Returns chats made from this phone number. Must
   * be in E.164 format (e.g., `+13343284472`). The `+` is automatically URL-encoded
   * by HTTP clients. If omitted, returns chats across all phone numbers owned by the
   * partner.
   */
  from?: string;

  /**
   * Filter chats by a participant handle. Only returns chats where this handle is a
   * participant. Can be an E.164 phone number (e.g., `+13343284472`) or an email
   * address (e.g., `user@example.com`). For phone numbers, the `+` is automatically
   * URL-encoded by HTTP clients.
   */
  to?: string;
}

export interface ChatSendVoicememoParams {
  /**
   * Reference to a voice memo file pre-uploaded via `POST /v3/attachments`. The file
   * is already stored, so sends using this ID skip the download step.
   *
   * Either `voice_memo_url` or `attachment_id` must be provided, but not both.
   */
  attachment_id?: string;

  /**
   * iMessage only. If the recipient has Do Not Disturb or another Focus on and the
   * voice memo is delivered silently, alert them anyway (iMessage's "Notify
   * Anyway"). Best effort: a no-op when the recipient was already notified.
   */
  force_notify?: boolean;

  /**
   * Send even though the recipient asked you to stop (`403`, error code `2024`).
   * Applies to this request only: the opt-out stays in place, so the next send
   * without this flag is rejected again. Every override is recorded against your API
   * key.
   */
  override_optout?: boolean;

  /**
   * URL of the voice memo audio file. Must be a publicly accessible HTTPS URL.
   *
   * Either `voice_memo_url` or `attachment_id` must be provided, but not both.
   */
  voice_memo_url?: string;
}

Chats.Participants = Participants;
Chats.Typing = Typing;
Chats.Messages = Messages;
Chats.Location = Location;
Chats.Polls = Polls;
Chats.Background = Background;

export declare namespace Chats {
  export {
    type Chat as Chat,
    type InlineSticker as InlineSticker,
    type LinkPart as LinkPart,
    type MediaPart as MediaPart,
    type MessageContent as MessageContent,
    type TextPart as TextPart,
    type ChatCreateResponse as ChatCreateResponse,
    type ChatUpdateResponse as ChatUpdateResponse,
    type ChatLeaveChatResponse as ChatLeaveChatResponse,
    type ChatSendVoicememoResponse as ChatSendVoicememoResponse,
    type ChatsListChatsPagination as ChatsListChatsPagination,
    type ChatCreateParams as ChatCreateParams,
    type ChatUpdateParams as ChatUpdateParams,
    type ChatListChatsParams as ChatListChatsParams,
    type ChatSendVoicememoParams as ChatSendVoicememoParams,
  };

  export {
    Participants as Participants,
    type ParticipantAddResponse as ParticipantAddResponse,
    type ParticipantRemoveResponse as ParticipantRemoveResponse,
    type ParticipantAddParams as ParticipantAddParams,
    type ParticipantRemoveParams as ParticipantRemoveParams,
  };

  export { Typing as Typing };

  export {
    Messages as Messages,
    type SentMessage as SentMessage,
    type MessageSendResponse as MessageSendResponse,
    type MessageListParams as MessageListParams,
    type MessageSendParams as MessageSendParams,
  };

  export {
    Location as Location,
    type GetChatLocationResponse as GetChatLocationResponse,
    type LocationRequestResponse as LocationRequestResponse,
    type StopChatLocationSharingResponse as StopChatLocationSharingResponse,
    type LocationStopParams as LocationStopParams,
  };

  export {
    Polls as Polls,
    type Poll as Poll,
    type PollEnvelope as PollEnvelope,
    type PollCreateParams as PollCreateParams,
  };

  export { Background as Background, type BackgroundSetParams as BackgroundSetParams };
}
