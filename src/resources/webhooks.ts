// File generated from our OpenAPI spec by Stainless. See CONTRIBUTING.md for details.

import { APIResource } from '../core/resource';
import * as PhoneNumbersAPI from './phone-numbers';
import * as Shared from './shared';
import * as WebhookEventsAPI from './webhook-events';
import { Webhook } from 'standardwebhooks';

export class Webhooks extends APIResource {
  unwrap(
    body: string,
    { headers, key }: { headers: Record<string, string>; key?: string },
  ): UnwrapWebhookEvent {
    if (headers !== undefined) {
      const keyStr: string | null = key === undefined ? this._client.webhookSecret : key;
      if (keyStr === null) throw new Error('Webhook key must not be null in order to unwrap');
      const wh = new Webhook(keyStr);
      wh.verify(body, headers);
    }
    return JSON.parse(body) as UnwrapWebhookEvent;
  }
}

/**
 * Unified payload for message webhooks when using `webhook_version: "2026-02-03"`.
 *
 * This schema is used for message.sent, message.received, message.delivered, and
 * message.read events when the subscription URL includes `?version=2026-02-03`.
 *
 * Key differences from V1 (2025-01-01):
 *
 * - `direction`: "inbound" or "outbound" instead of `is_from_me` boolean
 * - `sender_handle`: Full handle object for the sender
 * - `chat`: Nested object with `id`, `is_group`, and `owner_handle`
 * - Message fields (`id`, `parts`, `effect`, etc.) are at the top level, not
 *   nested in `message`
 *
 * Timestamps indicate the message state:
 *
 * - `message.sent`: sent_at set, delivered_at=null, read_at=null
 * - `message.received`: sent_at set, delivered_at=null, read_at=null
 * - `message.delivered`: sent_at set, delivered_at set, read_at=null
 * - `message.read`: sent_at set, delivered_at set, read_at set
 */
export interface MessageEventV2 {
  /**
   * Message identifier
   */
  id: string;

  /**
   * Chat information
   */
  chat: MessageEventV2.Chat;

  /**
   * Message direction - "outbound" if sent by you, "inbound" if received
   */
  direction: 'inbound' | 'outbound';

  /**
   * Message parts (text and/or media)
   */
  parts: Array<
    | SchemasTextPartResponse
    | SchemasMediaPartResponse
    | MessageEventV2.SchemasLinkPartResponse
    | MessageEventV2.SchemasIMessageAppPartResponse
    | MessageEventV2.SchemasAppClipPartResponse
  >;

  /**
   * The handle that sent this message
   */
  sender_handle: Shared.ChatHandle;

  /**
   * Messaging service type. Where this names the transport a message used, it is
   * per-message: a chat's own `service` can differ from a message in it, and Apple
   * can downgrade an individual message.
   */
  service: Shared.ServiceType;

  /**
   * When the message was delivered. Null if not yet delivered.
   */
  delivered_at?: string | null;

  /**
   * When the sending device was first seen for this sender (this item's time for a
   * newly seen device). Absent for SMS/RCS, for items from your own line, and when
   * the device could not be identified.
   */
  device_first_seen_at?: string | null;

  /**
   * An opaque identifier for the sending device, stable per device and the same
   * across messages, edits, reactions and poll votes from it. Pair it with
   * `device_status` to tell a sender's devices apart, including after a new device
   * has become `known`. Absent for SMS/RCS, for items from your own line, and when
   * the device could not be identified.
   */
  device_id?: string | null;

  /**
   * The device a sender used, relative to devices we've seen from them before.
   * `first_contact` = their first device (first message we've seen from this
   * sender); `known` = a device we've seen before; `new` = a device we have NOT seen
   * for a sender who already had one (the account/SIM-takeover signal).
   */
  device_status?: 'first_contact' | 'known' | 'new' | null;

  /**
   * iMessage effect applied to a message (screen or bubble animation)
   */
  effect?: SchemasMessageEffect | null;

  /**
   * Idempotency key for deduplication of outbound messages.
   */
  idempotency_key?: string | null;

  /**
   * @deprecated Preferred messaging service type. Includes "auto" for default
   * fallback behavior.
   */
  preferred_service?: 'iMessage' | 'SMS' | 'RCS' | 'auto' | null;

  /**
   * When the message was read. Null if not yet read.
   */
  read_at?: string | null;

  /**
   * Present only when this message was recovered by reconciliation rather than
   * delivered live, and set to the time of that recovery. The field is omitted
   * entirely for normally-delivered messages, which is the overwhelming majority.
   * When present, expect `sent_at` to be substantially earlier than delivery of this
   * event: the message is genuine but is arriving late and out of real-time order,
   * so treat it as history rather than as a live inbound (for example, suppress
   * auto-replies).
   */
  reconciled_at?: string;

  /**
   * Reference to the message this is replying to (for threaded replies)
   */
  reply_to?: MessageEventV2.ReplyTo | null;

  /**
   * When the message was sent. Null if not yet sent.
   */
  sent_at?: string | null;

  /**
   * Subject line of the message, shown in bold above the text. Null if none. Only
   * iMessage and MMS support a subject. RCS does not: a subject sent over RCS
   * arrives merged into the text as its first line.
   */
  subject?: string | null;

  /**
   * True when this message was sent on a zero-day-retention line. `parts` is always
   * empty in that case — Linq never persists this message's content, so there is
   * nothing to include here, not even a count or type of what was sent.
   */
  zero_retention?: boolean;
}

export namespace MessageEventV2 {
  /**
   * Chat information
   */
  export interface Chat {
    /**
     * Chat identifier
     */
    id: string;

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
    is_group?: boolean | null;

    /**
     * Your phone number's handle. Always has is_me=true.
     */
    owner_handle?: Shared.ChatHandle | null;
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
   * A rich link preview part
   */
  export interface SchemasLinkPartResponse {
    /**
     * Indicates this is a rich link preview part
     */
    type: 'link';

    /**
     * The URL
     */
    value: string;
  }

  /**
   * An iMessage app card part.
   */
  export interface SchemasIMessageAppPartResponse {
    /**
     * Identifies the iMessage app (Messages app extension) that backs the card.
     */
    app: SchemasIMessageAppPartResponse.App;

    /**
     * Visible layout of the card.
     */
    layout: SchemasIMessageAppPartResponse.Layout;

    /**
     * Indicates this is an iMessage app card part.
     */
    type: 'imessage_app';

    /**
     * The URL the recipient's app opens when the user taps the card.
     */
    url: string;

    /**
     * Fallback text for surfaces that cannot render the card.
     */
    fallback_text?: string | null;
  }

  export namespace SchemasIMessageAppPartResponse {
    /**
     * Identifies the iMessage app (Messages app extension) that backs the card.
     */
    export interface App {
      /**
       * Bundle identifier of the Messages app extension.
       */
      bundle_id: string;

      /**
       * Display name of the app.
       */
      name: string;

      /**
       * The app's 10-character team identifier.
       */
      team_id: string;

      /**
       * The owning app's App Store id, when known.
       */
      app_store_id?: number | null;
    }

    /**
     * Visible layout of the card.
     */
    export interface Layout {
      /**
       * Primary label, top-left and bold.
       */
      caption?: string | null;

      /**
       * Secondary label, below caption on the left.
       */
      subcaption?: string | null;

      /**
       * Label shown top-right.
       */
      trailing_caption?: string | null;

      /**
       * Label shown below trailing_caption.
       */
      trailing_subcaption?: string | null;
    }
  }

  /**
   * An Apple Pay App Clip payment card part
   */
  export interface SchemasAppClipPartResponse {
    /**
     * Indicates this is an App Clip payment card part
     */
    type: 'app_clip';

    /**
     * The checkout link the card opens
     */
    value: string;

    /**
     * The card's summary line, composed by Linq from the checkout session
     */
    description?: string;

    /**
     * The card's preview image
     */
    image_url?: string;

    /**
     * The card's headline, composed by Linq from the checkout session
     */
    title?: string;
  }

  /**
   * Reference to the message this is replying to (for threaded replies)
   */
  export interface ReplyTo {
    /**
     * ID of the message being replied to
     */
    message_id?: string;

    /**
     * Index of the part being replied to
     */
    part_index?: number;
  }
}

/**
 * Message content nested within webhook events
 */
export interface MessagePayload {
  /**
   * Message identifier
   */
  id?: string;

  /**
   * When the message record was created
   */
  created_at?: string;

  /**
   * When the message was delivered
   */
  delivered_at?: string | null;

  /**
   * When the sending device was first seen for this sender (this item's time for a
   * newly seen device). Absent for SMS/RCS, for items from your own line, and when
   * the device could not be identified.
   */
  device_first_seen_at?: string | null;

  /**
   * An opaque identifier for the sending device, stable per device and the same
   * across messages, edits, reactions and poll votes from it. Pair it with
   * `device_status` to tell a sender's devices apart, including after a new device
   * has become `known`. Absent for SMS/RCS, for items from your own line, and when
   * the device could not be identified.
   */
  device_id?: string | null;

  /**
   * The device a sender used, relative to devices we've seen from them before.
   * `first_contact` = their first device (first message we've seen from this
   * sender); `known` = a device we've seen before; `new` = a device we have NOT seen
   * for a sender who already had one (the account/SIM-takeover signal).
   */
  device_status?: 'first_contact' | 'known' | 'new' | null;

  /**
   * iMessage effect applied to a message (screen or bubble animation)
   */
  effect?: SchemasMessageEffect;

  /**
   * Whether the message has been delivered
   */
  is_delivered?: boolean;

  /**
   * Whether the message has been read
   */
  is_read?: boolean;

  /**
   * Message content parts (text and/or media)
   */
  parts?: Array<
    | SchemasTextPartResponse
    | SchemasMediaPartResponse
    | MessagePayload.SchemasLinkPartResponse
    | MessagePayload.SchemasIMessageAppPartResponse
    | MessagePayload.SchemasAppClipPartResponse
  >;

  /**
   * When the message was read
   */
  read_at?: string | null;

  /**
   * Present only when this message was recovered by reconciliation rather than
   * delivered live, and set to the time of that recovery. The field is omitted
   * entirely for normally-delivered messages, which is the overwhelming majority.
   * When present, expect `sent_at` to be substantially earlier than delivery of this
   * event: the message is genuine but is arriving late and out of real-time order,
   * so treat it as history rather than as a live inbound (for example, suppress
   * auto-replies).
   */
  reconciled_at?: string;

  /**
   * Reference to the message this is replying to
   */
  reply_to?: MessagePayload.ReplyTo;

  /**
   * When the message was sent
   */
  sent_at?: string | null;

  /**
   * Subject line of the message (iMessage and MMS only; RCS does not support a
   * subject). Null if none.
   */
  subject?: string | null;

  /**
   * When the message record was last updated
   */
  updated_at?: string;

  /**
   * True when this message was sent on a zero-day-retention line. `parts` is always
   * empty in that case — Linq never persists this message's content, so there is
   * nothing to include here, not even a count or type of what was sent.
   */
  zero_retention?: boolean;
}

export namespace MessagePayload {
  /**
   * A rich link preview part
   */
  export interface SchemasLinkPartResponse {
    /**
     * Indicates this is a rich link preview part
     */
    type: 'link';

    /**
     * The URL
     */
    value: string;
  }

  /**
   * An iMessage app card part.
   */
  export interface SchemasIMessageAppPartResponse {
    /**
     * Identifies the iMessage app (Messages app extension) that backs the card.
     */
    app: SchemasIMessageAppPartResponse.App;

    /**
     * Visible layout of the card.
     */
    layout: SchemasIMessageAppPartResponse.Layout;

    /**
     * Indicates this is an iMessage app card part.
     */
    type: 'imessage_app';

    /**
     * The URL the recipient's app opens when the user taps the card.
     */
    url: string;

    /**
     * Fallback text for surfaces that cannot render the card.
     */
    fallback_text?: string | null;
  }

  export namespace SchemasIMessageAppPartResponse {
    /**
     * Identifies the iMessage app (Messages app extension) that backs the card.
     */
    export interface App {
      /**
       * Bundle identifier of the Messages app extension.
       */
      bundle_id: string;

      /**
       * Display name of the app.
       */
      name: string;

      /**
       * The app's 10-character team identifier.
       */
      team_id: string;

      /**
       * The owning app's App Store id, when known.
       */
      app_store_id?: number | null;
    }

    /**
     * Visible layout of the card.
     */
    export interface Layout {
      /**
       * Primary label, top-left and bold.
       */
      caption?: string | null;

      /**
       * Secondary label, below caption on the left.
       */
      subcaption?: string | null;

      /**
       * Label shown top-right.
       */
      trailing_caption?: string | null;

      /**
       * Label shown below trailing_caption.
       */
      trailing_subcaption?: string | null;
    }
  }

  /**
   * An Apple Pay App Clip payment card part
   */
  export interface SchemasAppClipPartResponse {
    /**
     * Indicates this is an App Clip payment card part
     */
    type: 'app_clip';

    /**
     * The checkout link the card opens
     */
    value: string;

    /**
     * The card's summary line, composed by Linq from the checkout session
     */
    description?: string;

    /**
     * The card's preview image
     */
    image_url?: string;

    /**
     * The card's headline, composed by Linq from the checkout session
     */
    title?: string;
  }

  /**
   * Reference to the message this is replying to
   */
  export interface ReplyTo {
    /**
     * The ID of the message being replied to
     */
    message_id?: string;

    /**
     * Index of the message part being replied to (0-based)
     */
    part_index?: number;
  }
}

export interface ReactionEventBase {
  /**
   * Whether this reaction was from the owner of the phone number (true) or from
   * someone else (false)
   */
  is_from_me: boolean;

  /**
   * Type of reaction. Standard iMessage tapbacks are love, like, dislike, laugh,
   * emphasize, question. Custom tapbacks have type "custom": an emoji tapback
   * carries the emoji in the custom_emoji field, and an image tapback carries the
   * image in the sticker field. Sticker reactions have type "sticker" with sticker
   * attachment details in the sticker field.
   */
  reaction_type: Shared.ReactionType;

  /**
   * Chat identifier (UUID)
   */
  chat_id?: string;

  /**
   * The actual emoji when reaction_type is "custom" and the tapback is an emoji.
   * Null otherwise.
   */
  custom_emoji?: string | null;

  /**
   * When the sending device was first seen for this sender (this item's time for a
   * newly seen device). Absent for SMS/RCS, for items from your own line, and when
   * the device could not be identified.
   */
  device_first_seen_at?: string | null;

  /**
   * An opaque identifier for the sending device, stable per device and the same
   * across messages, edits, reactions and poll votes from it. Pair it with
   * `device_status` to tell a sender's devices apart, including after a new device
   * has become `known`. Absent for SMS/RCS, for items from your own line, and when
   * the device could not be identified.
   */
  device_id?: string | null;

  /**
   * The device a sender used, relative to devices we've seen from them before.
   * `first_contact` = their first device (first message we've seen from this
   * sender); `known` = a device we've seen before; `new` = a device we have NOT seen
   * for a sender who already had one (the account/SIM-takeover signal).
   */
  device_status?: 'first_contact' | 'known' | 'new' | null;

  /**
   * @deprecated DEPRECATED: Use from_handle instead. Phone number or email address
   * of the person who added/removed the reaction.
   */
  from?: string;

  /**
   * The person who added/removed the reaction as a full handle object
   */
  from_handle?: Shared.ChatHandle;

  /**
   * Message identifier (UUID) that the reaction was added to or removed from
   */
  message_id?: string;

  /**
   * Index of the message part that was reacted to (0-based)
   */
  part_index?: number;

  /**
   * When the reaction was added or removed
   */
  reacted_at?: string;

  /**
   * Identifier for this reaction, matching `id` on the message's `reactions`.
   * Changing a tapback keeps the same id, and `reaction.removed` carries the id of
   * the reaction it removed. Pass it to
   * `PATCH /v3/messages/{messageId}/reactions/{reactionId}` to move a sticker.
   * Stickers stack, so this is what distinguishes one sticker from another on the
   * same message.
   */
  reaction_id?: string;

  /**
   * Messaging service type. Where this names the transport a message used, it is
   * per-message: a chat's own `service` can differ from a message in it, and Apple
   * can downgrade an individual message.
   */
  service?: Shared.ServiceType;

  /**
   * The image when reaction_type is "sticker", or when reaction_type is "custom" and
   * the tapback is an image. Null otherwise.
   */
  sticker?: ReactionEventBase.Sticker | null;
}

export namespace ReactionEventBase {
  /**
   * The image when reaction_type is "sticker", or when reaction_type is "custom" and
   * the tapback is an image. Null otherwise.
   */
  export interface Sticker {
    /**
     * Filename of the sticker
     */
    file_name?: string;

    /**
     * Sticker image height in pixels
     */
    height?: number;

    /**
     * MIME type of the sticker image
     */
    mime_type?: string;

    /**
     * Presigned URL for downloading the sticker image (expires in 1 hour).
     */
    url?: string;

    /**
     * Sticker image width in pixels
     */
    width?: number;
  }
}

/**
 * A media attachment part
 */
export interface SchemasMediaPartResponse {
  /**
   * Unique attachment identifier
   */
  id: string;

  /**
   * Filename of the attachment. On iMessage lines, an inbound HEIC, HEIF or TIFF
   * image converted to JPEG ends in `.jpeg`, and a CAF voice memo converted to M4A
   * ends in `.m4a`.
   */
  filename: string;

  /**
   * MIME type of the file as delivered. Inbound HEIC, HEIF and TIFF images are
   * converted to `image/jpeg` on iMessage lines. See
   * [Receiving Images and Audio](/channel/imessage/api/resources/attachments#receiving-images-and-audio).
   */
  mime_type: string;

  /**
   * File size in bytes
   */
  size_bytes: number;

  /**
   * Indicates this is a media attachment part
   */
  type: 'media';

  /**
   * Presigned URL for downloading the attachment (expires in 1 hour).
   */
  url: string;
}

/**
 * iMessage effect applied to a message (screen or bubble animation)
 */
export interface SchemasMessageEffect {
  /**
   * Effect name (confetti, fireworks, slam, gentle, etc.)
   */
  name?: string;

  /**
   * Effect category
   */
  type?: 'screen' | 'bubble';
}

/**
 * A text message part
 */
export interface SchemasTextPartResponse {
  /**
   * Indicates this is a text message part
   */
  type: 'text';

  /**
   * The text content
   */
  value: string;

  /**
   * Stickers placed inside the text, in the order they appear in `value`. `null`
   * when the part has none.
   *
   * Set on messages sent with `inline_stickers`. An inline sticker received over
   * iMessage currently arrives as a separate media part.
   */
  inline_stickers?: Array<Shared.InlineStickerResponse> | null;

  /**
   * @deprecated DEPRECATED: Use `mentions` instead. Handle (E.164 phone number or
   * Apple ID email) of the **first** mention on this part. A part may carry several
   * mentions; this field shows only the first in `value` order, so it cannot be used
   * to determine whether a given participant was mentioned. `null` when the part
   * carries no mention.
   */
  mention?: string | null;

  /**
   * @deprecated DEPRECATED: Use `mentions[].range` instead. Character range
   * `[start, end)` in `value` highlighted as the **first** mention only. `null` when
   * the range was omitted (the whole `value` is highlighted) or the part carries no
   * mention. _Characters are measured as UTF-16 code units. Most characters count as
   * 1; some emoji count as 2._
   */
  mention_range?: Array<number> | null;

  /**
   * Every mention on this part, in the order they appear in `value`. `null` when the
   * part carries no mention. A part can carry several mentions of different people —
   * check `is_me` to tell whether this line was one of them.
   *
   * Only iMessage carries mentions. On a received message this is populated when the
   * sender was on iMessage; SMS and RCS have no way to mark a mention, so a message
   * from an SMS or RCS participant arrives as plain text with `mentions` null, even
   * in a group where other participants are on iMessage.
   */
  mentions?: Array<SchemasTextPartResponse.Mention> | null;

  /**
   * Text decorations applied to character ranges in the value
   */
  text_decorations?: Array<Shared.TextDecoration> | null;
}

export namespace SchemasTextPartResponse {
  /**
   * One mention on a text part — who was mentioned, and which characters of `value`
   * are the mention. A part carries one of these per mention, in the order they
   * appear in the text, so a message naming two people has two entries.
   */
  export interface Mention {
    /**
     * Address of the mentioned participant, exactly as the device recorded it — an
     * E.164 phone number or an email address.
     */
    handle: string;

    /**
     * Whether the mentioned participant is this line.
     */
    is_me: boolean;

    /**
     * Character range `[start, end)` in `value` highlighted as this mention.
     * _Characters are measured as UTF-16 code units. Most characters count as 1; some
     * emoji count as 2._
     */
    range: Array<number>;
  }
}

/**
 * Complete webhook payload for message.sent events (2026-02-03 format)
 */
export interface MessageSentWebhookEvent {
  /**
   * API version for the webhook payload format
   */
  api_version: string;

  /**
   * When the event was created
   */
  created_at: string;

  /**
   * Unified payload for message webhooks when using `webhook_version: "2026-02-03"`.
   *
   * This schema is used for message.sent, message.received, message.delivered, and
   * message.read events when the subscription URL includes `?version=2026-02-03`.
   *
   * Key differences from V1 (2025-01-01):
   *
   * - `direction`: "inbound" or "outbound" instead of `is_from_me` boolean
   * - `sender_handle`: Full handle object for the sender
   * - `chat`: Nested object with `id`, `is_group`, and `owner_handle`
   * - Message fields (`id`, `parts`, `effect`, etc.) are at the top level, not
   *   nested in `message`
   *
   * Timestamps indicate the message state:
   *
   * - `message.sent`: sent_at set, delivered_at=null, read_at=null
   * - `message.received`: sent_at set, delivered_at=null, read_at=null
   * - `message.delivered`: sent_at set, delivered_at set, read_at=null
   * - `message.read`: sent_at set, delivered_at set, read_at set
   */
  data: MessageEventV2;

  /**
   * Unique identifier for this event (for deduplication)
   */
  event_id: string;

  /**
   * Valid webhook event types that can be subscribed to.
   *
   * **Note:** `message.edited` is only delivered to subscriptions using
   * `webhook_version: "2026-02-03"`. Subscribing to this event on a v2025
   * subscription will not produce any deliveries.
   */
  event_type: WebhookEventsAPI.WebhookEventType;

  /**
   * Partner identifier. Present on all webhooks for cross-referencing.
   */
  partner_id: string;

  /**
   * Trace ID for debugging and correlation across systems.
   */
  trace_id: string;

  /**
   * Date-based webhook payload version. Determined by the `?version=` query
   * parameter in your webhook subscription URL. If no version parameter is
   * specified, defaults based on subscription creation date.
   */
  webhook_version: string;
}

/**
 * Complete webhook payload for message.received events (2026-02-03 format)
 */
export interface MessageReceivedWebhookEvent {
  /**
   * API version for the webhook payload format
   */
  api_version: string;

  /**
   * When the event was created
   */
  created_at: string;

  /**
   * Unified payload for message webhooks when using `webhook_version: "2026-02-03"`.
   *
   * This schema is used for message.sent, message.received, message.delivered, and
   * message.read events when the subscription URL includes `?version=2026-02-03`.
   *
   * Key differences from V1 (2025-01-01):
   *
   * - `direction`: "inbound" or "outbound" instead of `is_from_me` boolean
   * - `sender_handle`: Full handle object for the sender
   * - `chat`: Nested object with `id`, `is_group`, and `owner_handle`
   * - Message fields (`id`, `parts`, `effect`, etc.) are at the top level, not
   *   nested in `message`
   *
   * Timestamps indicate the message state:
   *
   * - `message.sent`: sent_at set, delivered_at=null, read_at=null
   * - `message.received`: sent_at set, delivered_at=null, read_at=null
   * - `message.delivered`: sent_at set, delivered_at set, read_at=null
   * - `message.read`: sent_at set, delivered_at set, read_at set
   */
  data: MessageEventV2;

  /**
   * Unique identifier for this event (for deduplication)
   */
  event_id: string;

  /**
   * Valid webhook event types that can be subscribed to.
   *
   * **Note:** `message.edited` is only delivered to subscriptions using
   * `webhook_version: "2026-02-03"`. Subscribing to this event on a v2025
   * subscription will not produce any deliveries.
   */
  event_type: WebhookEventsAPI.WebhookEventType;

  /**
   * Partner identifier. Present on all webhooks for cross-referencing.
   */
  partner_id: string;

  /**
   * Trace ID for debugging and correlation across systems.
   */
  trace_id: string;

  /**
   * Date-based webhook payload version. Determined by the `?version=` query
   * parameter in your webhook subscription URL. If no version parameter is
   * specified, defaults based on subscription creation date.
   */
  webhook_version: string;
}

/**
 * Complete webhook payload for message.read events (2026-02-03 format)
 */
export interface MessageReadWebhookEvent {
  /**
   * API version for the webhook payload format
   */
  api_version: string;

  /**
   * When the event was created
   */
  created_at: string;

  /**
   * Unified payload for message webhooks when using `webhook_version: "2026-02-03"`.
   *
   * This schema is used for message.sent, message.received, message.delivered, and
   * message.read events when the subscription URL includes `?version=2026-02-03`.
   *
   * Key differences from V1 (2025-01-01):
   *
   * - `direction`: "inbound" or "outbound" instead of `is_from_me` boolean
   * - `sender_handle`: Full handle object for the sender
   * - `chat`: Nested object with `id`, `is_group`, and `owner_handle`
   * - Message fields (`id`, `parts`, `effect`, etc.) are at the top level, not
   *   nested in `message`
   *
   * Timestamps indicate the message state:
   *
   * - `message.sent`: sent_at set, delivered_at=null, read_at=null
   * - `message.received`: sent_at set, delivered_at=null, read_at=null
   * - `message.delivered`: sent_at set, delivered_at set, read_at=null
   * - `message.read`: sent_at set, delivered_at set, read_at set
   */
  data: MessageEventV2;

  /**
   * Unique identifier for this event (for deduplication)
   */
  event_id: string;

  /**
   * Valid webhook event types that can be subscribed to.
   *
   * **Note:** `message.edited` is only delivered to subscriptions using
   * `webhook_version: "2026-02-03"`. Subscribing to this event on a v2025
   * subscription will not produce any deliveries.
   */
  event_type: WebhookEventsAPI.WebhookEventType;

  /**
   * Partner identifier. Present on all webhooks for cross-referencing.
   */
  partner_id: string;

  /**
   * Trace ID for debugging and correlation across systems.
   */
  trace_id: string;

  /**
   * Date-based webhook payload version. Determined by the `?version=` query
   * parameter in your webhook subscription URL. If no version parameter is
   * specified, defaults based on subscription creation date.
   */
  webhook_version: string;
}

/**
 * Complete webhook payload for message.delivered events (2026-02-03 format)
 */
export interface MessageDeliveredWebhookEvent {
  /**
   * API version for the webhook payload format
   */
  api_version: string;

  /**
   * When the event was created
   */
  created_at: string;

  /**
   * Unified payload for message webhooks when using `webhook_version: "2026-02-03"`.
   *
   * This schema is used for message.sent, message.received, message.delivered, and
   * message.read events when the subscription URL includes `?version=2026-02-03`.
   *
   * Key differences from V1 (2025-01-01):
   *
   * - `direction`: "inbound" or "outbound" instead of `is_from_me` boolean
   * - `sender_handle`: Full handle object for the sender
   * - `chat`: Nested object with `id`, `is_group`, and `owner_handle`
   * - Message fields (`id`, `parts`, `effect`, etc.) are at the top level, not
   *   nested in `message`
   *
   * Timestamps indicate the message state:
   *
   * - `message.sent`: sent_at set, delivered_at=null, read_at=null
   * - `message.received`: sent_at set, delivered_at=null, read_at=null
   * - `message.delivered`: sent_at set, delivered_at set, read_at=null
   * - `message.read`: sent_at set, delivered_at set, read_at set
   */
  data: MessageEventV2;

  /**
   * Unique identifier for this event (for deduplication)
   */
  event_id: string;

  /**
   * Valid webhook event types that can be subscribed to.
   *
   * **Note:** `message.edited` is only delivered to subscriptions using
   * `webhook_version: "2026-02-03"`. Subscribing to this event on a v2025
   * subscription will not produce any deliveries.
   */
  event_type: WebhookEventsAPI.WebhookEventType;

  /**
   * Partner identifier. Present on all webhooks for cross-referencing.
   */
  partner_id: string;

  /**
   * Trace ID for debugging and correlation across systems.
   */
  trace_id: string;

  /**
   * Date-based webhook payload version. Determined by the `?version=` query
   * parameter in your webhook subscription URL. If no version parameter is
   * specified, defaults based on subscription creation date.
   */
  webhook_version: string;
}

/**
 * Complete webhook payload for message.failed events
 */
export interface MessageFailedWebhookEvent {
  /**
   * API version for the webhook payload format
   */
  api_version: string;

  /**
   * When the event was created
   */
  created_at: string;

  /**
   * Error details for message.failed webhook events. See
   * [WebhookErrorCode](#/components/schemas/WebhookErrorCode) for the full error
   * code reference.
   *
   * This event can follow `message.sent`. In rare cases the message can still be
   * delivered after this event fires — a `message.delivered` webhook for the same
   * message ID may follow.
   */
  data: MessageFailedWebhookEvent.Data;

  /**
   * Unique identifier for this event (for deduplication)
   */
  event_id: string;

  /**
   * Valid webhook event types that can be subscribed to.
   *
   * **Note:** `message.edited` is only delivered to subscriptions using
   * `webhook_version: "2026-02-03"`. Subscribing to this event on a v2025
   * subscription will not produce any deliveries.
   */
  event_type: WebhookEventsAPI.WebhookEventType;

  /**
   * Partner identifier. Present on all webhooks for cross-referencing.
   */
  partner_id: string;

  /**
   * Trace ID for debugging and correlation across systems.
   */
  trace_id: string;

  /**
   * Date-based webhook payload version. Determined by the `?version=` query
   * parameter in your webhook subscription URL. If no version parameter is
   * specified, defaults based on subscription creation date.
   */
  webhook_version: string;
}

export namespace MessageFailedWebhookEvent {
  /**
   * Error details for message.failed webhook events. See
   * [WebhookErrorCode](#/components/schemas/WebhookErrorCode) for the full error
   * code reference.
   *
   * This event can follow `message.sent`. In rare cases the message can still be
   * delivered after this event fires — a `message.delivered` webhook for the same
   * message ID may follow.
   */
  export interface Data {
    /**
     * Error codes in webhook failure events. The possible set varies by event:
     * message.failed and poll.failed can carry 3007, 4001, 4002, 4005, 4007, or 4008
     * (4006 is deprecated and no longer sent); the group update failure events
     * (chat.group_name_update_failed, chat.group_icon_update_failed) carry 3007 or
     * 4001; chat.background_update_failed carries 1005, 2011, 4001, or 5002.
     */
    code: number;

    /**
     * When the failure was detected
     */
    failed_at: string;

    /**
     * The chat the failed message belongs to, in the same shape as `chat` on the other
     * message webhooks. `is_group` and `health_status` are absent when the chat could
     * not be loaded.
     */
    chat?: Data.Chat;

    /**
     * Chat identifier (UUID)
     */
    chat_id?: string;

    /**
     * Opaque diagnostic code identifying the specific failure class within `code`.
     * Values are not enumerated and may change without notice — log it and include it
     * in support requests, but do not branch on it.
     */
    detail_code?: number | null;

    /**
     * Message identifier (UUID)
     */
    message_id?: string;

    /**
     * @deprecated Preferred messaging service type. Includes "auto" for default
     * fallback behavior.
     */
    preferred_service?: 'iMessage' | 'SMS' | 'RCS' | 'auto' | null;

    /**
     * Human-readable description of the failure
     */
    reason?: string;

    /**
     * Messaging service type. Where this names the transport a message used, it is
     * per-message: a chat's own `service` can differ from a message in it, and Apple
     * can downgrade an individual message.
     */
    service?: Shared.ServiceType | null;
  }

  export namespace Data {
    /**
     * The chat the failed message belongs to, in the same shape as `chat` on the other
     * message webhooks. `is_group` and `health_status` are absent when the chat could
     * not be loaded.
     */
    export interface Chat {
      /**
       * Chat identifier
       */
      id?: string;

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
      health_status?: Chat.HealthStatus;

      /**
       * Whether this is a group chat
       */
      is_group?: boolean;

      /**
       * Your phone number's handle, i.e. the line the message failed on. Always has
       * is_me=true.
       */
      owner_handle?: Shared.ChatHandle;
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
}

/**
 * Complete webhook payload for message.edited events (2026-02-03 format only)
 */
export interface MessageEditedWebhookEvent {
  /**
   * API version for the webhook payload format
   */
  api_version: string;

  /**
   * When the event was created
   */
  created_at: string;

  /**
   * Payload for `message.edited` events (2026-02-03 format).
   *
   * Describes which part of a message was edited and when. Only text parts can be
   * edited. Only available for subscriptions using `webhook_version: "2026-02-03"`.
   *
   * On an inbound iMessage edit, `device_id`, `device_status` and
   * `device_first_seen_at` describe the device that made the edit, which may differ
   * from the device that sent the original message (any device on the sender's Apple
   * ID can edit it). They are absent when that device could not be identified; they
   * are never copied from the original message.
   */
  data: MessageEditedWebhookEvent.Data;

  /**
   * Unique identifier for this event (for deduplication)
   */
  event_id: string;

  /**
   * Valid webhook event types that can be subscribed to.
   *
   * **Note:** `message.edited` is only delivered to subscriptions using
   * `webhook_version: "2026-02-03"`. Subscribing to this event on a v2025
   * subscription will not produce any deliveries.
   */
  event_type: WebhookEventsAPI.WebhookEventType;

  /**
   * Partner identifier. Present on all webhooks for cross-referencing.
   */
  partner_id: string;

  /**
   * Trace ID for debugging and correlation across systems.
   */
  trace_id: string;

  /**
   * Date-based webhook payload version. Determined by the `?version=` query
   * parameter in your webhook subscription URL. If no version parameter is
   * specified, defaults based on subscription creation date.
   */
  webhook_version: string;
}

export namespace MessageEditedWebhookEvent {
  /**
   * Payload for `message.edited` events (2026-02-03 format).
   *
   * Describes which part of a message was edited and when. Only text parts can be
   * edited. Only available for subscriptions using `webhook_version: "2026-02-03"`.
   *
   * On an inbound iMessage edit, `device_id`, `device_status` and
   * `device_first_seen_at` describe the device that made the edit, which may differ
   * from the device that sent the original message (any device on the sender's Apple
   * ID can edit it). They are absent when that device could not be identified; they
   * are never copied from the original message.
   */
  export interface Data {
    /**
     * Message identifier
     */
    id: string;

    /**
     * Chat context
     */
    chat: Data.Chat;

    /**
     * "outbound" if you sent the original message, "inbound" if you received it
     */
    direction: 'outbound' | 'inbound';

    /**
     * When the edit occurred
     */
    edited_at: string;

    /**
     * The edited part
     */
    part: Data.Part;

    /**
     * The handle that sent (and edited) this message
     */
    sender_handle: Shared.ChatHandle;

    /**
     * When the sending device was first seen for this sender (this item's time for a
     * newly seen device). Absent for SMS/RCS, for items from your own line, and when
     * the device could not be identified.
     */
    device_first_seen_at?: string | null;

    /**
     * An opaque identifier for the sending device, stable per device and the same
     * across messages, edits, reactions and poll votes from it. Pair it with
     * `device_status` to tell a sender's devices apart, including after a new device
     * has become `known`. Absent for SMS/RCS, for items from your own line, and when
     * the device could not be identified.
     */
    device_id?: string | null;

    /**
     * The device a sender used, relative to devices we've seen from them before.
     * `first_contact` = their first device (first message we've seen from this
     * sender); `known` = a device we've seen before; `new` = a device we have NOT seen
     * for a sender who already had one (the account/SIM-takeover signal).
     */
    device_status?: 'first_contact' | 'known' | 'new' | null;

    /**
     * True when the edited message is on a zero-day-retention line. Behavior differs
     * by `direction`: on an outbound edit, `part.text` is empty — you already saw the
     * real edited text once, synchronously, in the edit API response, and Linq never
     * persists it. On an inbound edit, `part.text` is still the real text as received;
     * zero-day-retention only means Linq never persists it.
     */
    zero_retention?: boolean;
  }

  export namespace Data {
    /**
     * Chat context
     */
    export interface Chat {
      /**
       * Chat identifier
       */
      id: string;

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
       * The handle that owns this chat (your phone number)
       */
      owner_handle: Shared.ChatHandle;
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
     * The edited part
     */
    export interface Part {
      /**
       * Zero-based index of the edited part within the message
       */
      index: number;

      /**
       * New text content of the part
       */
      text: string;
    }
  }
}

/**
 * Complete webhook payload for reaction.added events
 */
export interface ReactionAddedWebhookEvent {
  /**
   * API version for the webhook payload format
   */
  api_version: string;

  /**
   * When the event was created
   */
  created_at: string;

  /**
   * Payload for reaction.added webhook events
   */
  data: ReactionEventBase;

  /**
   * Unique identifier for this event (for deduplication)
   */
  event_id: string;

  /**
   * Valid webhook event types that can be subscribed to.
   *
   * **Note:** `message.edited` is only delivered to subscriptions using
   * `webhook_version: "2026-02-03"`. Subscribing to this event on a v2025
   * subscription will not produce any deliveries.
   */
  event_type: WebhookEventsAPI.WebhookEventType;

  /**
   * Partner identifier. Present on all webhooks for cross-referencing.
   */
  partner_id: string;

  /**
   * Trace ID for debugging and correlation across systems.
   */
  trace_id: string;

  /**
   * Date-based webhook payload version. Determined by the `?version=` query
   * parameter in your webhook subscription URL. If no version parameter is
   * specified, defaults based on subscription creation date.
   */
  webhook_version: string;
}

/**
 * Complete webhook payload for reaction.removed events
 */
export interface ReactionRemovedWebhookEvent {
  /**
   * API version for the webhook payload format
   */
  api_version: string;

  /**
   * When the event was created
   */
  created_at: string;

  /**
   * Payload for reaction.removed webhook events
   */
  data: ReactionEventBase;

  /**
   * Unique identifier for this event (for deduplication)
   */
  event_id: string;

  /**
   * Valid webhook event types that can be subscribed to.
   *
   * **Note:** `message.edited` is only delivered to subscriptions using
   * `webhook_version: "2026-02-03"`. Subscribing to this event on a v2025
   * subscription will not produce any deliveries.
   */
  event_type: WebhookEventsAPI.WebhookEventType;

  /**
   * Partner identifier. Present on all webhooks for cross-referencing.
   */
  partner_id: string;

  /**
   * Trace ID for debugging and correlation across systems.
   */
  trace_id: string;

  /**
   * Date-based webhook payload version. Determined by the `?version=` query
   * parameter in your webhook subscription URL. If no version parameter is
   * specified, defaults based on subscription creation date.
   */
  webhook_version: string;
}

/**
 * Complete webhook payload for poll.received events
 */
export interface PollReceivedWebhookEvent {
  /**
   * API version for the webhook payload format
   */
  api_version: string;

  /**
   * When the event was created
   */
  created_at: string;

  /**
   * Payload for poll.received — a poll created by someone else and delivered to your
   * line. Carries the full poll snapshot (options, no voters yet) at receipt time.
   */
  data: PollReceivedWebhookEvent.Data;

  /**
   * Unique identifier for this event (for deduplication)
   */
  event_id: string;

  /**
   * Valid webhook event types that can be subscribed to.
   *
   * **Note:** `message.edited` is only delivered to subscriptions using
   * `webhook_version: "2026-02-03"`. Subscribing to this event on a v2025
   * subscription will not produce any deliveries.
   */
  event_type: WebhookEventsAPI.WebhookEventType;

  /**
   * Partner identifier. Present on all webhooks for cross-referencing.
   */
  partner_id: string;

  /**
   * Trace ID for debugging and correlation across systems.
   */
  trace_id: string;

  /**
   * Date-based webhook payload version. Determined by the `?version=` query
   * parameter in your webhook subscription URL. If no version parameter is
   * specified, defaults based on subscription creation date.
   */
  webhook_version: string;
}

export namespace PollReceivedWebhookEvent {
  /**
   * Payload for poll.received — a poll created by someone else and delivered to your
   * line. Carries the full poll snapshot (options, no voters yet) at receipt time.
   */
  export interface Data {
    /**
     * Chat info for poll webhook events.
     */
    chat: Data.Chat;

    created_at: string;

    direction: 'inbound' | 'outbound';

    message_id: string;

    poll: Data.Poll;

    received_at: string;

    service: string;

    updated_at: string;

    /**
     * When the sending device was first seen for this sender (this item's time for a
     * newly seen device). Absent for SMS/RCS, for items from your own line, and when
     * the device could not be identified.
     */
    device_first_seen_at?: string | null;

    /**
     * An opaque identifier for the sending device, stable per device and the same
     * across messages, edits, reactions and poll votes from it. Pair it with
     * `device_status` to tell a sender's devices apart, including after a new device
     * has become `known`. Absent for SMS/RCS, for items from your own line, and when
     * the device could not be identified.
     */
    device_id?: string | null;

    /**
     * The device a sender used, relative to devices we've seen from them before.
     * `first_contact` = their first device (first message we've seen from this
     * sender); `known` = a device we've seen before; `new` = a device we have NOT seen
     * for a sender who already had one (the account/SIM-takeover signal).
     */
    device_status?: 'first_contact' | 'known' | 'new' | null;

    /**
     * The line that created the poll (is_me=false for an inbound poll).
     */
    sender_handle?: Shared.ChatHandle | null;

    /**
     * True when your line has zero-day-retention enabled. Unlike other poll webhooks,
     * option `text` here is still the real, unstripped text as received — Linq never
     * persists it in the database, but this webhook fires from the live inbound event,
     * not a database read, so this is the one place it's shown.
     */
    zero_retention?: boolean;
  }

  export namespace Data {
    /**
     * Chat info for poll webhook events.
     */
    export interface Chat {
      id: string;

      is_group?: boolean | null;

      owner_handle?: Shared.ChatHandle | null;
    }

    export interface Poll {
      options: Array<Poll.Option>;

      /**
       * Distinct participants across the whole poll.
       */
      total_voters: number;
    }

    export namespace Poll {
      export interface Option {
        can_be_edited: boolean;

        /**
         * The participant who added this option: the poll creator for the options the poll
         * was created with, whoever added it for later ones. On a poll.updated it matches
         * the event's `sender_handle`.
         */
        creator_handle: Shared.ChatHandle;

        option_id: string;

        text: string;

        voters: Array<Option.Voter>;
      }

      export namespace Option {
        export interface Voter {
          handle: string;

          voted_at: string;
        }
      }
    }
  }
}

/**
 * Complete webhook payload for poll.sent events
 */
export interface PollSentWebhookEvent {
  /**
   * API version for the webhook payload format
   */
  api_version: string;

  /**
   * When the event was created
   */
  created_at: string;

  /**
   * Payload for poll.sent, poll.delivered, and poll.read webhook events. Timestamps
   * indicate state (null = not yet happened): sent → sent_at; delivered →
   * +delivered_at; read → +read_at.
   */
  data: PollSentWebhookEvent.Data;

  /**
   * Unique identifier for this event (for deduplication)
   */
  event_id: string;

  /**
   * Valid webhook event types that can be subscribed to.
   *
   * **Note:** `message.edited` is only delivered to subscriptions using
   * `webhook_version: "2026-02-03"`. Subscribing to this event on a v2025
   * subscription will not produce any deliveries.
   */
  event_type: WebhookEventsAPI.WebhookEventType;

  /**
   * Partner identifier. Present on all webhooks for cross-referencing.
   */
  partner_id: string;

  /**
   * Trace ID for debugging and correlation across systems.
   */
  trace_id: string;

  /**
   * Date-based webhook payload version. Determined by the `?version=` query
   * parameter in your webhook subscription URL. If no version parameter is
   * specified, defaults based on subscription creation date.
   */
  webhook_version: string;
}

export namespace PollSentWebhookEvent {
  /**
   * Payload for poll.sent, poll.delivered, and poll.read webhook events. Timestamps
   * indicate state (null = not yet happened): sent → sent_at; delivered →
   * +delivered_at; read → +read_at.
   */
  export interface Data {
    /**
     * Chat info for poll webhook events.
     */
    chat: Data.Chat;

    created_at: string;

    direction: 'inbound' | 'outbound';

    message_id: string;

    poll: Data.Poll;

    service: string;

    updated_at: string;

    delivered_at?: string | null;

    read_at?: string | null;

    /**
     * The handle that sent the poll.
     */
    sender_handle?: Shared.ChatHandle | null;

    sent_at?: string | null;

    /**
     * True when this poll was sent on a zero-day-retention line. Every option's `text`
     * is empty in that case — Linq never persists poll option text, so there is
     * nothing to include here. The real text was only ever shown once, synchronously,
     * in the API response when the poll was created or added to.
     */
    zero_retention?: boolean;
  }

  export namespace Data {
    /**
     * Chat info for poll webhook events.
     */
    export interface Chat {
      id: string;

      is_group?: boolean | null;

      owner_handle?: Shared.ChatHandle | null;
    }

    export interface Poll {
      options: Array<Poll.Option>;

      /**
       * Distinct participants across the whole poll.
       */
      total_voters: number;
    }

    export namespace Poll {
      export interface Option {
        can_be_edited: boolean;

        /**
         * The participant who added this option: the poll creator for the options the poll
         * was created with, whoever added it for later ones. On a poll.updated it matches
         * the event's `sender_handle`.
         */
        creator_handle: Shared.ChatHandle;

        option_id: string;

        text: string;

        voters: Array<Option.Voter>;
      }

      export namespace Option {
        export interface Voter {
          handle: string;

          voted_at: string;
        }
      }
    }
  }
}

/**
 * Complete webhook payload for poll.delivered events
 */
export interface PollDeliveredWebhookEvent {
  /**
   * API version for the webhook payload format
   */
  api_version: string;

  /**
   * When the event was created
   */
  created_at: string;

  /**
   * Payload for poll.sent, poll.delivered, and poll.read webhook events. Timestamps
   * indicate state (null = not yet happened): sent → sent_at; delivered →
   * +delivered_at; read → +read_at.
   */
  data: PollDeliveredWebhookEvent.Data;

  /**
   * Unique identifier for this event (for deduplication)
   */
  event_id: string;

  /**
   * Valid webhook event types that can be subscribed to.
   *
   * **Note:** `message.edited` is only delivered to subscriptions using
   * `webhook_version: "2026-02-03"`. Subscribing to this event on a v2025
   * subscription will not produce any deliveries.
   */
  event_type: WebhookEventsAPI.WebhookEventType;

  /**
   * Partner identifier. Present on all webhooks for cross-referencing.
   */
  partner_id: string;

  /**
   * Trace ID for debugging and correlation across systems.
   */
  trace_id: string;

  /**
   * Date-based webhook payload version. Determined by the `?version=` query
   * parameter in your webhook subscription URL. If no version parameter is
   * specified, defaults based on subscription creation date.
   */
  webhook_version: string;
}

export namespace PollDeliveredWebhookEvent {
  /**
   * Payload for poll.sent, poll.delivered, and poll.read webhook events. Timestamps
   * indicate state (null = not yet happened): sent → sent_at; delivered →
   * +delivered_at; read → +read_at.
   */
  export interface Data {
    /**
     * Chat info for poll webhook events.
     */
    chat: Data.Chat;

    created_at: string;

    direction: 'inbound' | 'outbound';

    message_id: string;

    poll: Data.Poll;

    service: string;

    updated_at: string;

    delivered_at?: string | null;

    read_at?: string | null;

    /**
     * The handle that sent the poll.
     */
    sender_handle?: Shared.ChatHandle | null;

    sent_at?: string | null;

    /**
     * True when this poll was sent on a zero-day-retention line. Every option's `text`
     * is empty in that case — Linq never persists poll option text, so there is
     * nothing to include here. The real text was only ever shown once, synchronously,
     * in the API response when the poll was created or added to.
     */
    zero_retention?: boolean;
  }

  export namespace Data {
    /**
     * Chat info for poll webhook events.
     */
    export interface Chat {
      id: string;

      is_group?: boolean | null;

      owner_handle?: Shared.ChatHandle | null;
    }

    export interface Poll {
      options: Array<Poll.Option>;

      /**
       * Distinct participants across the whole poll.
       */
      total_voters: number;
    }

    export namespace Poll {
      export interface Option {
        can_be_edited: boolean;

        /**
         * The participant who added this option: the poll creator for the options the poll
         * was created with, whoever added it for later ones. On a poll.updated it matches
         * the event's `sender_handle`.
         */
        creator_handle: Shared.ChatHandle;

        option_id: string;

        text: string;

        voters: Array<Option.Voter>;
      }

      export namespace Option {
        export interface Voter {
          handle: string;

          voted_at: string;
        }
      }
    }
  }
}

/**
 * Complete webhook payload for poll.read events
 */
export interface PollReadWebhookEvent {
  /**
   * API version for the webhook payload format
   */
  api_version: string;

  /**
   * When the event was created
   */
  created_at: string;

  /**
   * Payload for poll.sent, poll.delivered, and poll.read webhook events. Timestamps
   * indicate state (null = not yet happened): sent → sent_at; delivered →
   * +delivered_at; read → +read_at.
   */
  data: PollReadWebhookEvent.Data;

  /**
   * Unique identifier for this event (for deduplication)
   */
  event_id: string;

  /**
   * Valid webhook event types that can be subscribed to.
   *
   * **Note:** `message.edited` is only delivered to subscriptions using
   * `webhook_version: "2026-02-03"`. Subscribing to this event on a v2025
   * subscription will not produce any deliveries.
   */
  event_type: WebhookEventsAPI.WebhookEventType;

  /**
   * Partner identifier. Present on all webhooks for cross-referencing.
   */
  partner_id: string;

  /**
   * Trace ID for debugging and correlation across systems.
   */
  trace_id: string;

  /**
   * Date-based webhook payload version. Determined by the `?version=` query
   * parameter in your webhook subscription URL. If no version parameter is
   * specified, defaults based on subscription creation date.
   */
  webhook_version: string;
}

export namespace PollReadWebhookEvent {
  /**
   * Payload for poll.sent, poll.delivered, and poll.read webhook events. Timestamps
   * indicate state (null = not yet happened): sent → sent_at; delivered →
   * +delivered_at; read → +read_at.
   */
  export interface Data {
    /**
     * Chat info for poll webhook events.
     */
    chat: Data.Chat;

    created_at: string;

    direction: 'inbound' | 'outbound';

    message_id: string;

    poll: Data.Poll;

    service: string;

    updated_at: string;

    delivered_at?: string | null;

    read_at?: string | null;

    /**
     * The handle that sent the poll.
     */
    sender_handle?: Shared.ChatHandle | null;

    sent_at?: string | null;

    /**
     * True when this poll was sent on a zero-day-retention line. Every option's `text`
     * is empty in that case — Linq never persists poll option text, so there is
     * nothing to include here. The real text was only ever shown once, synchronously,
     * in the API response when the poll was created or added to.
     */
    zero_retention?: boolean;
  }

  export namespace Data {
    /**
     * Chat info for poll webhook events.
     */
    export interface Chat {
      id: string;

      is_group?: boolean | null;

      owner_handle?: Shared.ChatHandle | null;
    }

    export interface Poll {
      options: Array<Poll.Option>;

      /**
       * Distinct participants across the whole poll.
       */
      total_voters: number;
    }

    export namespace Poll {
      export interface Option {
        can_be_edited: boolean;

        /**
         * The participant who added this option: the poll creator for the options the poll
         * was created with, whoever added it for later ones. On a poll.updated it matches
         * the event's `sender_handle`.
         */
        creator_handle: Shared.ChatHandle;

        option_id: string;

        text: string;

        voters: Array<Option.Voter>;
      }

      export namespace Option {
        export interface Voter {
          handle: string;

          voted_at: string;
        }
      }
    }
  }
}

/**
 * Complete webhook payload for poll.updated events
 */
export interface PollUpdatedWebhookEvent {
  /**
   * API version for the webhook payload format
   */
  api_version: string;

  /**
   * When the event was created
   */
  created_at: string;

  /**
   * Payload for poll.updated (option(s) added — add-only).
   */
  data: PollUpdatedWebhookEvent.Data;

  /**
   * Unique identifier for this event (for deduplication)
   */
  event_id: string;

  /**
   * Valid webhook event types that can be subscribed to.
   *
   * **Note:** `message.edited` is only delivered to subscriptions using
   * `webhook_version: "2026-02-03"`. Subscribing to this event on a v2025
   * subscription will not produce any deliveries.
   */
  event_type: WebhookEventsAPI.WebhookEventType;

  /**
   * Partner identifier. Present on all webhooks for cross-referencing.
   */
  partner_id: string;

  /**
   * Trace ID for debugging and correlation across systems.
   */
  trace_id: string;

  /**
   * Date-based webhook payload version. Determined by the `?version=` query
   * parameter in your webhook subscription URL. If no version parameter is
   * specified, defaults based on subscription creation date.
   */
  webhook_version: string;
}

export namespace PollUpdatedWebhookEvent {
  /**
   * Payload for poll.updated (option(s) added — add-only).
   */
  export interface Data {
    /**
     * Only the options this update added — never the ones the poll already had. Fetch
     * the poll to read its full option set.
     */
    added_options: Array<Data.AddedOption>;

    /**
     * Chat info for poll webhook events.
     */
    chat: Data.Chat;

    /**
     * Who added the option(s): `outbound` if your line did, `inbound` if another
     * participant did. It describes the add, not the poll, so adding an option to a
     * participant's poll is `outbound`.
     */
    direction: 'inbound' | 'outbound';

    message_id: string;

    /**
     * The participant who added the option(s): your line if you added them, otherwise
     * the participant who did. Independent of who created the poll. Always present.
     */
    sender_handle: Shared.ChatHandle;

    service: string;

    /**
     * When the sending device was first seen for this sender (this item's time for a
     * newly seen device). Absent for SMS/RCS, for items from your own line, and when
     * the device could not be identified.
     */
    device_first_seen_at?: string | null;

    /**
     * An opaque identifier for the sending device, stable per device and the same
     * across messages, edits, reactions and poll votes from it. Pair it with
     * `device_status` to tell a sender's devices apart, including after a new device
     * has become `known`. Absent for SMS/RCS, for items from your own line, and when
     * the device could not be identified.
     */
    device_id?: string | null;

    /**
     * The device a sender used, relative to devices we've seen from them before.
     * `first_contact` = their first device (first message we've seen from this
     * sender); `known` = a device we've seen before; `new` = a device we have NOT seen
     * for a sender who already had one (the account/SIM-takeover signal).
     */
    device_status?: 'first_contact' | 'known' | 'new' | null;

    /**
     * True when zero-day-retention applies to this update. Behavior differs by
     * `direction`: on an inbound update, `added_options[].text` is the real text a
     * participant just added; on an outbound update, it is empty — you already saw the
     * real text once, synchronously, in the API response when you made the add, and
     * this webhook is built from a database read, which never stored it.
     */
    zero_retention?: boolean;
  }

  export namespace Data {
    export interface AddedOption {
      can_be_edited: boolean;

      /**
       * The participant who added this option: the poll creator for the options the poll
       * was created with, whoever added it for later ones. On a poll.updated it matches
       * the event's `sender_handle`.
       */
      creator_handle: Shared.ChatHandle;

      option_id: string;

      text: string;

      voters: Array<AddedOption.Voter>;
    }

    export namespace AddedOption {
      export interface Voter {
        handle: string;

        voted_at: string;
      }
    }

    /**
     * Chat info for poll webhook events.
     */
    export interface Chat {
      id: string;

      is_group?: boolean | null;

      owner_handle?: Shared.ChatHandle | null;
    }
  }
}

/**
 * Complete webhook payload for poll.failed events
 */
export interface PollFailedWebhookEvent {
  /**
   * API version for the webhook payload format
   */
  api_version: string;

  /**
   * When the event was created
   */
  created_at: string;

  /**
   * Payload for poll.failed — an outbound poll (or poll action) that failed to send.
   * Carries the poll snapshot at failure time plus the error and when it failed.
   */
  data: PollFailedWebhookEvent.Data;

  /**
   * Unique identifier for this event (for deduplication)
   */
  event_id: string;

  /**
   * Valid webhook event types that can be subscribed to.
   *
   * **Note:** `message.edited` is only delivered to subscriptions using
   * `webhook_version: "2026-02-03"`. Subscribing to this event on a v2025
   * subscription will not produce any deliveries.
   */
  event_type: WebhookEventsAPI.WebhookEventType;

  /**
   * Partner identifier. Present on all webhooks for cross-referencing.
   */
  partner_id: string;

  /**
   * Trace ID for debugging and correlation across systems.
   */
  trace_id: string;

  /**
   * Date-based webhook payload version. Determined by the `?version=` query
   * parameter in your webhook subscription URL. If no version parameter is
   * specified, defaults based on subscription creation date.
   */
  webhook_version: string;
}

export namespace PollFailedWebhookEvent {
  /**
   * Payload for poll.failed — an outbound poll (or poll action) that failed to send.
   * Carries the poll snapshot at failure time plus the error and when it failed.
   */
  export interface Data {
    /**
     * Chat info for poll webhook events.
     */
    chat: Data.Chat;

    direction: 'inbound' | 'outbound';

    error: Data.Error;

    failed_at: string;

    message_id: string;

    poll: Data.Poll;

    service: string;

    /**
     * Null on failure (the send never landed).
     */
    sender_handle?: Shared.ChatHandle | null;

    /**
     * True when this poll was sent on a zero-day-retention line. `poll` is built from
     * the same database read as poll.sent/delivered/read, so every option's `text` is
     * empty.
     */
    zero_retention?: boolean;
  }

  export namespace Data {
    /**
     * Chat info for poll webhook events.
     */
    export interface Chat {
      id: string;

      is_group?: boolean | null;

      owner_handle?: Shared.ChatHandle | null;
    }

    export interface Error {
      /**
       * Error codes in webhook failure events. The possible set varies by event:
       * message.failed and poll.failed can carry 3007, 4001, 4002, 4005, 4007, or 4008
       * (4006 is deprecated and no longer sent); the group update failure events
       * (chat.group_name_update_failed, chat.group_icon_update_failed) carry 3007 or
       * 4001; chat.background_update_failed carries 1005, 2011, 4001, or 5002.
       */
      code: number;

      message: string;
    }

    export interface Poll {
      options: Array<Poll.Option>;

      /**
       * Distinct participants across the whole poll.
       */
      total_voters: number;
    }

    export namespace Poll {
      export interface Option {
        can_be_edited: boolean;

        /**
         * The participant who added this option: the poll creator for the options the poll
         * was created with, whoever added it for later ones. On a poll.updated it matches
         * the event's `sender_handle`.
         */
        creator_handle: Shared.ChatHandle;

        option_id: string;

        text: string;

        voters: Array<Option.Voter>;
      }

      export namespace Option {
        export interface Voter {
          handle: string;

          voted_at: string;
        }
      }
    }
  }
}

/**
 * Complete webhook payload for poll.vote.added events
 */
export interface PollVoteAddedWebhookEvent {
  /**
   * API version for the webhook payload format
   */
  api_version: string;

  /**
   * When the event was created
   */
  created_at: string;

  /**
   * Payload for poll.vote.added and poll.vote.removed (one option toggled).
   */
  data: PollVoteAddedWebhookEvent.Data;

  /**
   * Unique identifier for this event (for deduplication)
   */
  event_id: string;

  /**
   * Valid webhook event types that can be subscribed to.
   *
   * **Note:** `message.edited` is only delivered to subscriptions using
   * `webhook_version: "2026-02-03"`. Subscribing to this event on a v2025
   * subscription will not produce any deliveries.
   */
  event_type: WebhookEventsAPI.WebhookEventType;

  /**
   * Partner identifier. Present on all webhooks for cross-referencing.
   */
  partner_id: string;

  /**
   * Trace ID for debugging and correlation across systems.
   */
  trace_id: string;

  /**
   * Date-based webhook payload version. Determined by the `?version=` query
   * parameter in your webhook subscription URL. If no version parameter is
   * specified, defaults based on subscription creation date.
   */
  webhook_version: string;
}

export namespace PollVoteAddedWebhookEvent {
  /**
   * Payload for poll.vote.added and poll.vote.removed (one option toggled).
   */
  export interface Data {
    /**
     * Chat info for poll webhook events.
     */
    chat: Data.Chat;

    direction: 'inbound' | 'outbound';

    message_id: string;

    option_id: string;

    /**
     * The voter — always present.
     */
    sender_handle: Shared.ChatHandle;

    service: string;

    /**
     * When the sending device was first seen for this sender (this item's time for a
     * newly seen device). Absent for SMS/RCS, for items from your own line, and when
     * the device could not be identified.
     */
    device_first_seen_at?: string | null;

    /**
     * An opaque identifier for the sending device, stable per device and the same
     * across messages, edits, reactions and poll votes from it. Pair it with
     * `device_status` to tell a sender's devices apart, including after a new device
     * has become `known`. Absent for SMS/RCS, for items from your own line, and when
     * the device could not be identified.
     */
    device_id?: string | null;

    /**
     * The device a sender used, relative to devices we've seen from them before.
     * `first_contact` = their first device (first message we've seen from this
     * sender); `known` = a device we've seen before; `new` = a device we have NOT seen
     * for a sender who already had one (the account/SIM-takeover signal).
     */
    device_status?: 'first_contact' | 'known' | 'new' | null;

    /**
     * True when this poll is on a zero-day-retention line. Votes are unaffected by
     * zero-day-retention — a vote choice is always persisted and delivered regardless
     * — this flag is informational only, telling you why this poll's other webhooks
     * (poll.sent, poll.updated, etc.) may carry empty option text.
     */
    zero_retention?: boolean;
  }

  export namespace Data {
    /**
     * Chat info for poll webhook events.
     */
    export interface Chat {
      id: string;

      is_group?: boolean | null;

      owner_handle?: Shared.ChatHandle | null;
    }
  }
}

/**
 * Complete webhook payload for poll.vote.removed events
 */
export interface PollVoteRemovedWebhookEvent {
  /**
   * API version for the webhook payload format
   */
  api_version: string;

  /**
   * When the event was created
   */
  created_at: string;

  /**
   * Payload for poll.vote.added and poll.vote.removed (one option toggled).
   */
  data: PollVoteRemovedWebhookEvent.Data;

  /**
   * Unique identifier for this event (for deduplication)
   */
  event_id: string;

  /**
   * Valid webhook event types that can be subscribed to.
   *
   * **Note:** `message.edited` is only delivered to subscriptions using
   * `webhook_version: "2026-02-03"`. Subscribing to this event on a v2025
   * subscription will not produce any deliveries.
   */
  event_type: WebhookEventsAPI.WebhookEventType;

  /**
   * Partner identifier. Present on all webhooks for cross-referencing.
   */
  partner_id: string;

  /**
   * Trace ID for debugging and correlation across systems.
   */
  trace_id: string;

  /**
   * Date-based webhook payload version. Determined by the `?version=` query
   * parameter in your webhook subscription URL. If no version parameter is
   * specified, defaults based on subscription creation date.
   */
  webhook_version: string;
}

export namespace PollVoteRemovedWebhookEvent {
  /**
   * Payload for poll.vote.added and poll.vote.removed (one option toggled).
   */
  export interface Data {
    /**
     * Chat info for poll webhook events.
     */
    chat: Data.Chat;

    direction: 'inbound' | 'outbound';

    message_id: string;

    option_id: string;

    /**
     * The voter — always present.
     */
    sender_handle: Shared.ChatHandle;

    service: string;

    /**
     * When the sending device was first seen for this sender (this item's time for a
     * newly seen device). Absent for SMS/RCS, for items from your own line, and when
     * the device could not be identified.
     */
    device_first_seen_at?: string | null;

    /**
     * An opaque identifier for the sending device, stable per device and the same
     * across messages, edits, reactions and poll votes from it. Pair it with
     * `device_status` to tell a sender's devices apart, including after a new device
     * has become `known`. Absent for SMS/RCS, for items from your own line, and when
     * the device could not be identified.
     */
    device_id?: string | null;

    /**
     * The device a sender used, relative to devices we've seen from them before.
     * `first_contact` = their first device (first message we've seen from this
     * sender); `known` = a device we've seen before; `new` = a device we have NOT seen
     * for a sender who already had one (the account/SIM-takeover signal).
     */
    device_status?: 'first_contact' | 'known' | 'new' | null;

    /**
     * True when this poll is on a zero-day-retention line. Votes are unaffected by
     * zero-day-retention — a vote choice is always persisted and delivered regardless
     * — this flag is informational only, telling you why this poll's other webhooks
     * (poll.sent, poll.updated, etc.) may carry empty option text.
     */
    zero_retention?: boolean;
  }

  export namespace Data {
    /**
     * Chat info for poll webhook events.
     */
    export interface Chat {
      id: string;

      is_group?: boolean | null;

      owner_handle?: Shared.ChatHandle | null;
    }
  }
}

/**
 * Complete webhook payload for poll.reaction.added events
 */
export interface PollReactionAddedWebhookEvent {
  /**
   * API version for the webhook payload format
   */
  api_version: string;

  /**
   * When the event was created
   */
  created_at: string;

  /**
   * Payload for poll.reaction.added — a reaction on a poll message. Same shape as
   * reaction.added; `message_id` is the poll-definition message's ID. Poll reactions
   * are stickers, which iMessage cannot remove, so there is no removal counterpart.
   */
  data: ReactionEventBase;

  /**
   * Unique identifier for this event (for deduplication)
   */
  event_id: string;

  /**
   * Valid webhook event types that can be subscribed to.
   *
   * **Note:** `message.edited` is only delivered to subscriptions using
   * `webhook_version: "2026-02-03"`. Subscribing to this event on a v2025
   * subscription will not produce any deliveries.
   */
  event_type: WebhookEventsAPI.WebhookEventType;

  /**
   * Partner identifier. Present on all webhooks for cross-referencing.
   */
  partner_id: string;

  /**
   * Trace ID for debugging and correlation across systems.
   */
  trace_id: string;

  /**
   * Date-based webhook payload version. Determined by the `?version=` query
   * parameter in your webhook subscription URL. If no version parameter is
   * specified, defaults based on subscription creation date.
   */
  webhook_version: string;
}

/**
 * Complete webhook payload for participant.added events
 */
export interface ParticipantAddedWebhookEvent {
  /**
   * API version for the webhook payload format
   */
  api_version: string;

  /**
   * When the event was created
   */
  created_at: string;

  /**
   * Payload for participant.added webhook events
   */
  data: ParticipantAddedWebhookEvent.Data;

  /**
   * Unique identifier for this event (for deduplication)
   */
  event_id: string;

  /**
   * Valid webhook event types that can be subscribed to.
   *
   * **Note:** `message.edited` is only delivered to subscriptions using
   * `webhook_version: "2026-02-03"`. Subscribing to this event on a v2025
   * subscription will not produce any deliveries.
   */
  event_type: WebhookEventsAPI.WebhookEventType;

  /**
   * Partner identifier. Present on all webhooks for cross-referencing.
   */
  partner_id: string;

  /**
   * Trace ID for debugging and correlation across systems.
   */
  trace_id: string;

  /**
   * Date-based webhook payload version. Determined by the `?version=` query
   * parameter in your webhook subscription URL. If no version parameter is
   * specified, defaults based on subscription creation date.
   */
  webhook_version: string;
}

export namespace ParticipantAddedWebhookEvent {
  /**
   * Payload for participant.added webhook events
   */
  export interface Data {
    /**
     * @deprecated DEPRECATED: Use participant instead. Handle (phone number or email
     * address) of the added participant.
     */
    handle: string;

    /**
     * When the participant was added
     */
    added_at?: string;

    /**
     * Chat identifier (UUID) of the group chat
     */
    chat_id?: string;

    /**
     * The added participant as a full handle object
     */
    participant?: Shared.ChatHandle;
  }
}

/**
 * Complete webhook payload for participant.removed events
 */
export interface ParticipantRemovedWebhookEvent {
  /**
   * API version for the webhook payload format
   */
  api_version: string;

  /**
   * When the event was created
   */
  created_at: string;

  /**
   * Payload for participant.removed webhook events
   */
  data: ParticipantRemovedWebhookEvent.Data;

  /**
   * Unique identifier for this event (for deduplication)
   */
  event_id: string;

  /**
   * Valid webhook event types that can be subscribed to.
   *
   * **Note:** `message.edited` is only delivered to subscriptions using
   * `webhook_version: "2026-02-03"`. Subscribing to this event on a v2025
   * subscription will not produce any deliveries.
   */
  event_type: WebhookEventsAPI.WebhookEventType;

  /**
   * Partner identifier. Present on all webhooks for cross-referencing.
   */
  partner_id: string;

  /**
   * Trace ID for debugging and correlation across systems.
   */
  trace_id: string;

  /**
   * Date-based webhook payload version. Determined by the `?version=` query
   * parameter in your webhook subscription URL. If no version parameter is
   * specified, defaults based on subscription creation date.
   */
  webhook_version: string;
}

export namespace ParticipantRemovedWebhookEvent {
  /**
   * Payload for participant.removed webhook events
   */
  export interface Data {
    /**
     * @deprecated DEPRECATED: Use participant instead. Handle (phone number or email
     * address) of the removed participant.
     */
    handle: string;

    /**
     * Chat identifier (UUID) of the group chat
     */
    chat_id?: string;

    /**
     * The removed participant as a full handle object
     */
    participant?: Shared.ChatHandle;

    /**
     * When the participant was removed
     */
    removed_at?: string;
  }
}

/**
 * Complete webhook payload for chat.created events
 */
export interface ChatCreatedWebhookEvent {
  /**
   * API version for the webhook payload format
   */
  api_version: string;

  /**
   * When the event was created
   */
  created_at: string;

  /**
   * Payload for chat.created webhook events. Matches GET /v3/chats/{chatId}
   * response.
   */
  data: ChatCreatedWebhookEvent.Data;

  /**
   * Unique identifier for this event (for deduplication)
   */
  event_id: string;

  /**
   * Valid webhook event types that can be subscribed to.
   *
   * **Note:** `message.edited` is only delivered to subscriptions using
   * `webhook_version: "2026-02-03"`. Subscribing to this event on a v2025
   * subscription will not produce any deliveries.
   */
  event_type: WebhookEventsAPI.WebhookEventType;

  /**
   * Partner identifier. Present on all webhooks for cross-referencing.
   */
  partner_id: string;

  /**
   * Trace ID for debugging and correlation across systems.
   */
  trace_id: string;

  /**
   * Date-based webhook payload version. Determined by the `?version=` query
   * parameter in your webhook subscription URL. If no version parameter is
   * specified, defaults based on subscription creation date.
   */
  webhook_version: string;
}

export namespace ChatCreatedWebhookEvent {
  /**
   * Payload for chat.created webhook events. Matches GET /v3/chats/{chatId}
   * response.
   */
  export interface Data {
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
    health_status: Data.HealthStatus;

    /**
     * Whether this is a group chat
     */
    is_group: boolean;

    /**
     * When the chat was last updated
     */
    updated_at: string;

    /**
     * Messaging service type. Where this names the transport a message used, it is
     * per-message: a chat's own `service` can differ from a message in it, and Apple
     * can downgrade an individual message.
     */
    service?: Shared.ServiceType | null;
  }

  export namespace Data {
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

/**
 * Complete webhook payload for chat.group_name_updated events
 */
export interface ChatGroupNameUpdatedWebhookEvent {
  /**
   * API version for the webhook payload format
   */
  api_version: string;

  /**
   * When the event was created
   */
  created_at: string;

  /**
   * Payload for chat.group_name_updated webhook events
   */
  data: ChatGroupNameUpdatedWebhookEvent.Data;

  /**
   * Unique identifier for this event (for deduplication)
   */
  event_id: string;

  /**
   * Valid webhook event types that can be subscribed to.
   *
   * **Note:** `message.edited` is only delivered to subscriptions using
   * `webhook_version: "2026-02-03"`. Subscribing to this event on a v2025
   * subscription will not produce any deliveries.
   */
  event_type: WebhookEventsAPI.WebhookEventType;

  /**
   * Partner identifier. Present on all webhooks for cross-referencing.
   */
  partner_id: string;

  /**
   * Trace ID for debugging and correlation across systems.
   */
  trace_id: string;

  /**
   * Date-based webhook payload version. Determined by the `?version=` query
   * parameter in your webhook subscription URL. If no version parameter is
   * specified, defaults based on subscription creation date.
   */
  webhook_version: string;
}

export namespace ChatGroupNameUpdatedWebhookEvent {
  /**
   * Payload for chat.group_name_updated webhook events
   */
  export interface Data {
    /**
     * Chat identifier (UUID) of the group chat
     */
    chat_id: string;

    /**
     * When the update occurred
     */
    updated_at: string;

    /**
     * The handle who made the change.
     */
    changed_by_handle?: Shared.ChatHandle | null;

    /**
     * New group name (null if the name was removed)
     */
    new_value?: string | null;

    /**
     * Previous group name (null if no previous name)
     */
    old_value?: string | null;
  }
}

/**
 * Complete webhook payload for chat.group_icon_updated events
 */
export interface ChatGroupIconUpdatedWebhookEvent {
  /**
   * API version for the webhook payload format
   */
  api_version: string;

  /**
   * When the event was created
   */
  created_at: string;

  /**
   * Payload for chat.group_icon_updated webhook events
   */
  data: ChatGroupIconUpdatedWebhookEvent.Data;

  /**
   * Unique identifier for this event (for deduplication)
   */
  event_id: string;

  /**
   * Valid webhook event types that can be subscribed to.
   *
   * **Note:** `message.edited` is only delivered to subscriptions using
   * `webhook_version: "2026-02-03"`. Subscribing to this event on a v2025
   * subscription will not produce any deliveries.
   */
  event_type: WebhookEventsAPI.WebhookEventType;

  /**
   * Partner identifier. Present on all webhooks for cross-referencing.
   */
  partner_id: string;

  /**
   * Trace ID for debugging and correlation across systems.
   */
  trace_id: string;

  /**
   * Date-based webhook payload version. Determined by the `?version=` query
   * parameter in your webhook subscription URL. If no version parameter is
   * specified, defaults based on subscription creation date.
   */
  webhook_version: string;
}

export namespace ChatGroupIconUpdatedWebhookEvent {
  /**
   * Payload for chat.group_icon_updated webhook events
   */
  export interface Data {
    /**
     * Chat identifier (UUID) of the group chat
     */
    chat_id: string;

    /**
     * When the update occurred
     */
    updated_at: string;

    /**
     * The handle who made the change.
     */
    changed_by_handle?: Shared.ChatHandle | null;

    /**
     * New icon URL (null if the icon was removed)
     */
    new_value?: string | null;

    /**
     * Previous icon URL (null if no previous icon)
     */
    old_value?: string | null;
  }
}

/**
 * Complete webhook payload for chat.group_name_update_failed events
 */
export interface ChatGroupNameUpdateFailedWebhookEvent {
  /**
   * API version for the webhook payload format
   */
  api_version: string;

  /**
   * When the event was created
   */
  created_at: string;

  /**
   * Error details for chat.group_name_update_failed webhook events. See
   * [WebhookErrorCode](#/components/schemas/WebhookErrorCode) for the full error
   * code reference.
   */
  data: ChatGroupNameUpdateFailedWebhookEvent.Data;

  /**
   * Unique identifier for this event (for deduplication)
   */
  event_id: string;

  /**
   * Valid webhook event types that can be subscribed to.
   *
   * **Note:** `message.edited` is only delivered to subscriptions using
   * `webhook_version: "2026-02-03"`. Subscribing to this event on a v2025
   * subscription will not produce any deliveries.
   */
  event_type: WebhookEventsAPI.WebhookEventType;

  /**
   * Partner identifier. Present on all webhooks for cross-referencing.
   */
  partner_id: string;

  /**
   * Trace ID for debugging and correlation across systems.
   */
  trace_id: string;

  /**
   * Date-based webhook payload version. Determined by the `?version=` query
   * parameter in your webhook subscription URL. If no version parameter is
   * specified, defaults based on subscription creation date.
   */
  webhook_version: string;
}

export namespace ChatGroupNameUpdateFailedWebhookEvent {
  /**
   * Error details for chat.group_name_update_failed webhook events. See
   * [WebhookErrorCode](#/components/schemas/WebhookErrorCode) for the full error
   * code reference.
   */
  export interface Data {
    /**
     * Chat identifier (UUID) of the group chat
     */
    chat_id: string;

    /**
     * Error codes in webhook failure events. The possible set varies by event:
     * message.failed and poll.failed can carry 3007, 4001, 4002, 4005, 4007, or 4008
     * (4006 is deprecated and no longer sent); the group update failure events
     * (chat.group_name_update_failed, chat.group_icon_update_failed) carry 3007 or
     * 4001; chat.background_update_failed carries 1005, 2011, 4001, or 5002.
     */
    error_code: number;

    /**
     * When the failure was detected
     */
    failed_at: string;
  }
}

/**
 * Complete webhook payload for chat.group_icon_update_failed events
 */
export interface ChatGroupIconUpdateFailedWebhookEvent {
  /**
   * API version for the webhook payload format
   */
  api_version: string;

  /**
   * When the event was created
   */
  created_at: string;

  /**
   * Error details for chat.group_icon_update_failed webhook events. See
   * [WebhookErrorCode](#/components/schemas/WebhookErrorCode) for the full error
   * code reference.
   */
  data: ChatGroupIconUpdateFailedWebhookEvent.Data;

  /**
   * Unique identifier for this event (for deduplication)
   */
  event_id: string;

  /**
   * Valid webhook event types that can be subscribed to.
   *
   * **Note:** `message.edited` is only delivered to subscriptions using
   * `webhook_version: "2026-02-03"`. Subscribing to this event on a v2025
   * subscription will not produce any deliveries.
   */
  event_type: WebhookEventsAPI.WebhookEventType;

  /**
   * Partner identifier. Present on all webhooks for cross-referencing.
   */
  partner_id: string;

  /**
   * Trace ID for debugging and correlation across systems.
   */
  trace_id: string;

  /**
   * Date-based webhook payload version. Determined by the `?version=` query
   * parameter in your webhook subscription URL. If no version parameter is
   * specified, defaults based on subscription creation date.
   */
  webhook_version: string;
}

export namespace ChatGroupIconUpdateFailedWebhookEvent {
  /**
   * Error details for chat.group_icon_update_failed webhook events. See
   * [WebhookErrorCode](#/components/schemas/WebhookErrorCode) for the full error
   * code reference.
   */
  export interface Data {
    /**
     * Chat identifier (UUID) of the group chat
     */
    chat_id: string;

    /**
     * Error codes in webhook failure events. The possible set varies by event:
     * message.failed and poll.failed can carry 3007, 4001, 4002, 4005, 4007, or 4008
     * (4006 is deprecated and no longer sent); the group update failure events
     * (chat.group_name_update_failed, chat.group_icon_update_failed) carry 3007 or
     * 4001; chat.background_update_failed carries 1005, 2011, 4001, or 5002.
     */
    error_code: number;

    /**
     * When the failure was detected
     */
    failed_at: string;
  }
}

/**
 * Complete webhook payload for chat.typing_indicator.started events
 */
export interface ChatTypingIndicatorStartedWebhookEvent {
  /**
   * API version for the webhook payload format
   */
  api_version: string;

  /**
   * When the event was created
   */
  created_at: string;

  /**
   * Payload for chat.typing_indicator.started webhook events
   */
  data: ChatTypingIndicatorStartedWebhookEvent.Data;

  /**
   * Unique identifier for this event (for deduplication)
   */
  event_id: string;

  /**
   * Valid webhook event types that can be subscribed to.
   *
   * **Note:** `message.edited` is only delivered to subscriptions using
   * `webhook_version: "2026-02-03"`. Subscribing to this event on a v2025
   * subscription will not produce any deliveries.
   */
  event_type: WebhookEventsAPI.WebhookEventType;

  /**
   * Partner identifier. Present on all webhooks for cross-referencing.
   */
  partner_id: string;

  /**
   * Trace ID for debugging and correlation across systems.
   */
  trace_id: string;

  /**
   * Date-based webhook payload version. Determined by the `?version=` query
   * parameter in your webhook subscription URL. If no version parameter is
   * specified, defaults based on subscription creation date.
   */
  webhook_version: string;
}

export namespace ChatTypingIndicatorStartedWebhookEvent {
  /**
   * Payload for chat.typing_indicator.started webhook events
   */
  export interface Data {
    /**
     * Chat identifier
     */
    chat_id: string;

    /**
     * Who is typing.
     */
    actor_handle?: Shared.ChatHandle | null;
  }
}

/**
 * Complete webhook payload for chat.typing_indicator.stopped events
 */
export interface ChatTypingIndicatorStoppedWebhookEvent {
  /**
   * API version for the webhook payload format
   */
  api_version: string;

  /**
   * When the event was created
   */
  created_at: string;

  /**
   * Payload for chat.typing_indicator.stopped webhook events
   */
  data: ChatTypingIndicatorStoppedWebhookEvent.Data;

  /**
   * Unique identifier for this event (for deduplication)
   */
  event_id: string;

  /**
   * Valid webhook event types that can be subscribed to.
   *
   * **Note:** `message.edited` is only delivered to subscriptions using
   * `webhook_version: "2026-02-03"`. Subscribing to this event on a v2025
   * subscription will not produce any deliveries.
   */
  event_type: WebhookEventsAPI.WebhookEventType;

  /**
   * Partner identifier. Present on all webhooks for cross-referencing.
   */
  partner_id: string;

  /**
   * Trace ID for debugging and correlation across systems.
   */
  trace_id: string;

  /**
   * Date-based webhook payload version. Determined by the `?version=` query
   * parameter in your webhook subscription URL. If no version parameter is
   * specified, defaults based on subscription creation date.
   */
  webhook_version: string;
}

export namespace ChatTypingIndicatorStoppedWebhookEvent {
  /**
   * Payload for chat.typing_indicator.stopped webhook events
   */
  export interface Data {
    /**
     * Chat identifier
     */
    chat_id: string;

    /**
     * Who stopped typing.
     */
    actor_handle?: Shared.ChatHandle | null;
  }
}

/**
 * Complete webhook payload for chat.background_updated events
 */
export interface ChatBackgroundUpdatedWebhookEvent {
  /**
   * API version for the webhook payload format
   */
  api_version: string;

  /**
   * When the event was created
   */
  created_at: string;

  /**
   * Payload for chat.background_updated webhook events.
   */
  data: ChatBackgroundUpdatedWebhookEvent.Data;

  /**
   * Unique identifier for this event (for deduplication)
   */
  event_id: string;

  /**
   * Valid webhook event types that can be subscribed to.
   *
   * **Note:** `message.edited` is only delivered to subscriptions using
   * `webhook_version: "2026-02-03"`. Subscribing to this event on a v2025
   * subscription will not produce any deliveries.
   */
  event_type: WebhookEventsAPI.WebhookEventType;

  /**
   * Partner identifier. Present on all webhooks for cross-referencing.
   */
  partner_id: string;

  /**
   * Trace ID for debugging and correlation across systems.
   */
  trace_id: string;

  /**
   * Date-based webhook payload version. Determined by the `?version=` query
   * parameter in your webhook subscription URL. If no version parameter is
   * specified, defaults based on subscription creation date.
   */
  webhook_version: string;
}

export namespace ChatBackgroundUpdatedWebhookEvent {
  /**
   * Payload for chat.background_updated webhook events.
   */
  export interface Data {
    /**
     * Chat information
     */
    chat: Data.Chat;

    /**
     * Who changed it. `is_me` is true when your own number set it.
     */
    actor_handle?: Shared.ChatHandle | null;

    /**
     * A chat transcript background. Fields are populated per `type`.
     */
    background?: Data.Background | null;
  }

  export namespace Data {
    /**
     * Chat information
     */
    export interface Chat {
      /**
       * Chat identifier
       */
      id: string;

      /**
       * Whether this is a group chat
       */
      is_group?: boolean | null;

      /**
       * Your phone number's handle. Always has is_me=true.
       */
      owner_handle?: Shared.ChatHandle | null;
    }

    /**
     * A chat transcript background. Fields are populated per `type`.
     */
    export interface Background {
      /**
       * The background family.
       */
      type: 'color' | 'dynamic' | 'photo';

      /**
       * Photo: a hosted URL for the background image, whether you set it or a
       * participant did. Apple stores the image, not the URL it came from, so the image
       * is re-hosted and this is our URL rather than the one you supplied. `null` only
       * if the image could not be hosted.
       */
      image_url?: string | null;

      /**
       * Color: the two gradient stops as hex, top then bottom.
       */
      shades?: Array<string> | null;

      /**
       * Dynamic: the animated style.
       */
      style?: 'sky' | 'water' | 'aurora' | 'glitter' | null;

      /**
       * Color: `custom` (the stored two colors) or a named swatch. Dynamic: the variant
       * within the `style` (e.g. `sunrise`).
       */
      variant?: string | null;
    }
  }
}

/**
 * Complete webhook payload for chat.background_update_failed events
 */
export interface ChatBackgroundUpdateFailedWebhookEvent {
  /**
   * API version for the webhook payload format
   */
  api_version: string;

  /**
   * When the event was created
   */
  created_at: string;

  /**
   * Error details for chat.background_update_failed webhook events. See
   * [WebhookErrorCode](#/components/schemas/WebhookErrorCode) for the full error
   * code reference.
   */
  data: ChatBackgroundUpdateFailedWebhookEvent.Data;

  /**
   * Unique identifier for this event (for deduplication)
   */
  event_id: string;

  /**
   * Valid webhook event types that can be subscribed to.
   *
   * **Note:** `message.edited` is only delivered to subscriptions using
   * `webhook_version: "2026-02-03"`. Subscribing to this event on a v2025
   * subscription will not produce any deliveries.
   */
  event_type: WebhookEventsAPI.WebhookEventType;

  /**
   * Partner identifier. Present on all webhooks for cross-referencing.
   */
  partner_id: string;

  /**
   * Trace ID for debugging and correlation across systems.
   */
  trace_id: string;

  /**
   * Date-based webhook payload version. Determined by the `?version=` query
   * parameter in your webhook subscription URL. If no version parameter is
   * specified, defaults based on subscription creation date.
   */
  webhook_version: string;
}

export namespace ChatBackgroundUpdateFailedWebhookEvent {
  /**
   * Error details for chat.background_update_failed webhook events. See
   * [WebhookErrorCode](#/components/schemas/WebhookErrorCode) for the full error
   * code reference.
   */
  export interface Data {
    /**
     * Chat identifier (UUID) whose background update failed
     */
    chat_id: string;

    /**
     * Error codes in webhook failure events. The possible set varies by event:
     * message.failed and poll.failed can carry 3007, 4001, 4002, 4005, 4007, or 4008
     * (4006 is deprecated and no longer sent); the group update failure events
     * (chat.group_name_update_failed, chat.group_icon_update_failed) carry 3007 or
     * 4001; chat.background_update_failed carries 1005, 2011, 4001, or 5002.
     */
    error_code: number;

    /**
     * When the failure was detected
     */
    failed_at: string;
  }
}

/**
 * Complete webhook payload for contact_card.received events
 */
export interface ContactCardReceivedWebhookEvent {
  /**
   * API version for the webhook payload format
   */
  api_version: string;

  /**
   * When the event was created
   */
  created_at: string;

  /**
   * Payload for contact_card.received webhook events.
   *
   * A contact belongs to a line, not to an individual chat. You receive one event
   * per person who shares their contact, regardless of how many chats they have in
   * common with your line.
   *
   * The event fires again whenever the shared contact's name or media changes.
   */
  data: ContactCardReceivedWebhookEvent.Data;

  /**
   * Unique identifier for this event (for deduplication)
   */
  event_id: string;

  /**
   * Valid webhook event types that can be subscribed to.
   *
   * **Note:** `message.edited` is only delivered to subscriptions using
   * `webhook_version: "2026-02-03"`. Subscribing to this event on a v2025
   * subscription will not produce any deliveries.
   */
  event_type: WebhookEventsAPI.WebhookEventType;

  /**
   * Partner identifier. Present on all webhooks for cross-referencing.
   */
  partner_id: string;

  /**
   * Trace ID for debugging and correlation across systems.
   */
  trace_id: string;

  /**
   * Date-based webhook payload version. Determined by the `?version=` query
   * parameter in your webhook subscription URL. If no version parameter is
   * specified, defaults based on subscription creation date.
   */
  webhook_version: string;
}

export namespace ContactCardReceivedWebhookEvent {
  /**
   * Payload for contact_card.received webhook events.
   *
   * A contact belongs to a line, not to an individual chat. You receive one event
   * per person who shares their contact, regardless of how many chats they have in
   * common with your line.
   *
   * The event fires again whenever the shared contact's name or media changes.
   */
  export interface Data {
    /**
     * First name from the shared contact card
     */
    first_name: string;

    /**
     * Last name from the shared contact card (may be empty)
     */
    last_name: string;

    /**
     * Which of your lines they shared it with.
     */
    owner_handle: string;

    /**
     * The person who shared their card — a phone number or email address.
     */
    sender_handle: string;

    /**
     * URL of the contact's media, served from `cdn.linqapp.com`. `null` when the
     * contact shared no media, and also when media was shared but could not be
     * retrieved — this field does not distinguish the two.
     *
     * Download the media and store it yourself. The URL may be signed and expire, in
     * as little as 45 minutes, and altering its query string invalidates it
     * immediately.
     */
    media_url?: string | null;
  }
}

/**
 * Complete webhook payload for phone_number.status_updated events
 */
export interface PhoneNumberStatusUpdatedWebhookEvent {
  /**
   * API version for the webhook payload format
   */
  api_version: string;

  /**
   * When the event was created
   */
  created_at: string;

  /**
   * Payload for phone_number.status_updated webhook events
   */
  data: PhoneNumberStatusUpdatedWebhookEvent.Data;

  /**
   * Unique identifier for this event (for deduplication)
   */
  event_id: string;

  /**
   * The type of event
   */
  event_type:
    | 'message.sent'
    | 'message.received'
    | 'message.read'
    | 'message.delivered'
    | 'message.failed'
    | 'message.edited'
    | 'reaction.added'
    | 'reaction.removed'
    | 'poll.received'
    | 'poll.failed'
    | 'poll.sent'
    | 'poll.delivered'
    | 'poll.read'
    | 'poll.updated'
    | 'poll.vote.added'
    | 'poll.vote.removed'
    | 'poll.reaction.added'
    | 'participant.added'
    | 'participant.removed'
    | 'chat.created'
    | 'chat.group_name_updated'
    | 'chat.group_icon_updated'
    | 'chat.group_name_update_failed'
    | 'chat.group_icon_update_failed'
    | 'chat.background_updated'
    | 'chat.background_update_failed'
    | 'chat.typing_indicator.started'
    | 'chat.typing_indicator.stopped'
    | 'phone_number.status_updated'
    | 'phone_number.assigned'
    | 'phone_number.released'
    | 'phone_number.line_type_updated'
    | 'contact_card.received'
    | 'location.sharing.started'
    | 'location.sharing.stopped'
    | 'payment.succeeded'
    | 'payment.canceled'
    | 'payment.expired'
    | 'payment.declined'
    | 'payment.authorized'
    | 'connection.created'
    | 'connection.revoked'
    | 'zero_day_retention.updated'
    | 'phone_number.forwarding_updated'
    | 'environment.line_moved'
    | 'contact_card.created'
    | 'contact_card.updated'
    | 'contact_card.deleted'
    | 'api_token.created'
    | 'api_token.renamed'
    | 'api_token.expiry_scheduled'
    | 'api_token.expired'
    | 'api_token.activated'
    | 'api_token.deleted'
    | 'environment.created'
    | 'environment.renamed'
    | 'environment.deleted'
    | 'webhook_subscription.created'
    | 'webhook_subscription.deleted'
    | 'webhook_subscription.target_url_changed'
    | 'webhook_subscription.enabled'
    | 'webhook_subscription.disabled'
    | 'webhook_subscription.events.updated'
    | 'webhook_subscription.phone_numbers.updated'
    | 'webhook_subscription.routing_headers_set'
    | 'webhook_subscription.routing_headers_cleared'
    | 'team_member.added'
    | 'team_member.signed_in'
    | 'team_member.signed_out';

  /**
   * Partner identifier. Present on all webhooks for cross-referencing.
   */
  partner_id: string;

  /**
   * Trace ID for debugging and correlation across systems.
   */
  trace_id: string;

  /**
   * Date-based webhook payload version. Determined by the `?version=` query
   * parameter in your webhook subscription URL. If no version parameter is
   * specified, defaults based on subscription creation date.
   */
  webhook_version: string;
}

export namespace PhoneNumberStatusUpdatedWebhookEvent {
  /**
   * Payload for phone_number.status_updated webhook events
   */
  export interface Data {
    /**
     * When the status change occurred
     */
    changed_at: string;

    /**
     * The new line reputation
     */
    new_reputation: 'HEALTHY' | 'AT_RISK' | 'CRITICAL';

    /**
     * The new service status
     */
    new_status: 'ACTIVE' | 'FLAGGED';

    /**
     * Phone number in E.164 format
     */
    phone_number: string;

    /**
     * The previous line reputation
     */
    previous_reputation: 'HEALTHY' | 'AT_RISK' | 'CRITICAL';

    /**
     * The previous service status
     */
    previous_status: 'ACTIVE' | 'FLAGGED';

    /**
     * The new line state
     */
    new_state?: 'HEALTHY' | 'WATCH' | 'NEEDS_ATTENTION' | 'DELIVERY_LIMITED';

    /**
     * The previous line state
     */
    previous_state?: 'HEALTHY' | 'WATCH' | 'NEEDS_ATTENTION' | 'DELIVERY_LIMITED';

    /**
     * What is behind `new_state`, in a stable order. Empty when nothing is.
     */
    reason_codes?: Array<PhoneNumbersAPI.ReputationDriverKey>;
  }
}

/**
 * Complete webhook payload for phone_number.assigned events
 */
export interface PhoneNumberAssignedWebhookEvent {
  /**
   * API version for the webhook payload format
   */
  api_version: string;

  /**
   * When the event was created
   */
  created_at: string;

  /**
   * Payload for phone_number.assigned and phone_number.released webhook events
   */
  data: PhoneNumberAssignedWebhookEvent.Data;

  /**
   * Unique identifier for this event (for deduplication)
   */
  event_id: string;

  /**
   * The type of event
   */
  event_type:
    | 'message.sent'
    | 'message.received'
    | 'message.read'
    | 'message.delivered'
    | 'message.failed'
    | 'message.edited'
    | 'reaction.added'
    | 'reaction.removed'
    | 'poll.received'
    | 'poll.failed'
    | 'poll.sent'
    | 'poll.delivered'
    | 'poll.read'
    | 'poll.updated'
    | 'poll.vote.added'
    | 'poll.vote.removed'
    | 'poll.reaction.added'
    | 'participant.added'
    | 'participant.removed'
    | 'chat.created'
    | 'chat.group_name_updated'
    | 'chat.group_icon_updated'
    | 'chat.group_name_update_failed'
    | 'chat.group_icon_update_failed'
    | 'chat.background_updated'
    | 'chat.background_update_failed'
    | 'chat.typing_indicator.started'
    | 'chat.typing_indicator.stopped'
    | 'phone_number.status_updated'
    | 'phone_number.assigned'
    | 'phone_number.released'
    | 'phone_number.line_type_updated'
    | 'contact_card.received'
    | 'location.sharing.started'
    | 'location.sharing.stopped'
    | 'payment.succeeded'
    | 'payment.canceled'
    | 'payment.expired'
    | 'payment.declined'
    | 'payment.authorized'
    | 'connection.created'
    | 'connection.revoked'
    | 'zero_day_retention.updated'
    | 'phone_number.forwarding_updated'
    | 'environment.line_moved'
    | 'contact_card.created'
    | 'contact_card.updated'
    | 'contact_card.deleted'
    | 'api_token.created'
    | 'api_token.renamed'
    | 'api_token.expiry_scheduled'
    | 'api_token.expired'
    | 'api_token.activated'
    | 'api_token.deleted'
    | 'environment.created'
    | 'environment.renamed'
    | 'environment.deleted'
    | 'webhook_subscription.created'
    | 'webhook_subscription.deleted'
    | 'webhook_subscription.target_url_changed'
    | 'webhook_subscription.enabled'
    | 'webhook_subscription.disabled'
    | 'webhook_subscription.events.updated'
    | 'webhook_subscription.phone_numbers.updated'
    | 'webhook_subscription.routing_headers_set'
    | 'webhook_subscription.routing_headers_cleared'
    | 'team_member.added'
    | 'team_member.signed_in'
    | 'team_member.signed_out';

  /**
   * Partner identifier. Present on all webhooks for cross-referencing.
   */
  partner_id: string;

  /**
   * Trace ID for debugging and correlation across systems.
   */
  trace_id: string;

  /**
   * Date-based webhook payload version. Determined by the `?version=` query
   * parameter in your webhook subscription URL. If no version parameter is
   * specified, defaults based on subscription creation date.
   */
  webhook_version: string;
}

export namespace PhoneNumberAssignedWebhookEvent {
  /**
   * Payload for phone_number.assigned and phone_number.released webhook events
   */
  export interface Data {
    /**
     * When the ownership change occurred
     */
    changed_at: string;

    /**
     * Phone number in E.164 format
     */
    phone_number: string;
  }
}

/**
 * Complete webhook payload for phone_number.released events
 */
export interface PhoneNumberReleasedWebhookEvent {
  /**
   * API version for the webhook payload format
   */
  api_version: string;

  /**
   * When the event was created
   */
  created_at: string;

  /**
   * Payload for phone_number.assigned and phone_number.released webhook events
   */
  data: PhoneNumberReleasedWebhookEvent.Data;

  /**
   * Unique identifier for this event (for deduplication)
   */
  event_id: string;

  /**
   * The type of event
   */
  event_type:
    | 'message.sent'
    | 'message.received'
    | 'message.read'
    | 'message.delivered'
    | 'message.failed'
    | 'message.edited'
    | 'reaction.added'
    | 'reaction.removed'
    | 'poll.received'
    | 'poll.failed'
    | 'poll.sent'
    | 'poll.delivered'
    | 'poll.read'
    | 'poll.updated'
    | 'poll.vote.added'
    | 'poll.vote.removed'
    | 'poll.reaction.added'
    | 'participant.added'
    | 'participant.removed'
    | 'chat.created'
    | 'chat.group_name_updated'
    | 'chat.group_icon_updated'
    | 'chat.group_name_update_failed'
    | 'chat.group_icon_update_failed'
    | 'chat.background_updated'
    | 'chat.background_update_failed'
    | 'chat.typing_indicator.started'
    | 'chat.typing_indicator.stopped'
    | 'phone_number.status_updated'
    | 'phone_number.assigned'
    | 'phone_number.released'
    | 'phone_number.line_type_updated'
    | 'contact_card.received'
    | 'location.sharing.started'
    | 'location.sharing.stopped'
    | 'payment.succeeded'
    | 'payment.canceled'
    | 'payment.expired'
    | 'payment.declined'
    | 'payment.authorized'
    | 'connection.created'
    | 'connection.revoked'
    | 'zero_day_retention.updated'
    | 'phone_number.forwarding_updated'
    | 'environment.line_moved'
    | 'contact_card.created'
    | 'contact_card.updated'
    | 'contact_card.deleted'
    | 'api_token.created'
    | 'api_token.renamed'
    | 'api_token.expiry_scheduled'
    | 'api_token.expired'
    | 'api_token.activated'
    | 'api_token.deleted'
    | 'environment.created'
    | 'environment.renamed'
    | 'environment.deleted'
    | 'webhook_subscription.created'
    | 'webhook_subscription.deleted'
    | 'webhook_subscription.target_url_changed'
    | 'webhook_subscription.enabled'
    | 'webhook_subscription.disabled'
    | 'webhook_subscription.events.updated'
    | 'webhook_subscription.phone_numbers.updated'
    | 'webhook_subscription.routing_headers_set'
    | 'webhook_subscription.routing_headers_cleared'
    | 'team_member.added'
    | 'team_member.signed_in'
    | 'team_member.signed_out';

  /**
   * Partner identifier. Present on all webhooks for cross-referencing.
   */
  partner_id: string;

  /**
   * Trace ID for debugging and correlation across systems.
   */
  trace_id: string;

  /**
   * Date-based webhook payload version. Determined by the `?version=` query
   * parameter in your webhook subscription URL. If no version parameter is
   * specified, defaults based on subscription creation date.
   */
  webhook_version: string;
}

export namespace PhoneNumberReleasedWebhookEvent {
  /**
   * Payload for phone_number.assigned and phone_number.released webhook events
   */
  export interface Data {
    /**
     * When the ownership change occurred
     */
    changed_at: string;

    /**
     * Phone number in E.164 format
     */
    phone_number: string;
  }
}

/**
 * Complete webhook payload for phone_number.line_type_updated events
 */
export interface PhoneNumberLineTypeUpdatedWebhookEvent {
  /**
   * API version for the webhook payload format
   */
  api_version: string;

  /**
   * When the event was created
   */
  created_at: string;

  /**
   * Payload for phone_number.line_type_updated webhook events
   */
  data: PhoneNumberLineTypeUpdatedWebhookEvent.Data;

  /**
   * Unique identifier for this event (for deduplication)
   */
  event_id: string;

  /**
   * The type of event
   */
  event_type:
    | 'message.sent'
    | 'message.received'
    | 'message.read'
    | 'message.delivered'
    | 'message.failed'
    | 'message.edited'
    | 'reaction.added'
    | 'reaction.removed'
    | 'poll.received'
    | 'poll.failed'
    | 'poll.sent'
    | 'poll.delivered'
    | 'poll.read'
    | 'poll.updated'
    | 'poll.vote.added'
    | 'poll.vote.removed'
    | 'poll.reaction.added'
    | 'participant.added'
    | 'participant.removed'
    | 'chat.created'
    | 'chat.group_name_updated'
    | 'chat.group_icon_updated'
    | 'chat.group_name_update_failed'
    | 'chat.group_icon_update_failed'
    | 'chat.background_updated'
    | 'chat.background_update_failed'
    | 'chat.typing_indicator.started'
    | 'chat.typing_indicator.stopped'
    | 'phone_number.status_updated'
    | 'phone_number.assigned'
    | 'phone_number.released'
    | 'phone_number.line_type_updated'
    | 'contact_card.received'
    | 'location.sharing.started'
    | 'location.sharing.stopped'
    | 'payment.succeeded'
    | 'payment.canceled'
    | 'payment.expired'
    | 'payment.declined'
    | 'payment.authorized'
    | 'connection.created'
    | 'connection.revoked'
    | 'zero_day_retention.updated'
    | 'phone_number.forwarding_updated'
    | 'environment.line_moved'
    | 'contact_card.created'
    | 'contact_card.updated'
    | 'contact_card.deleted'
    | 'api_token.created'
    | 'api_token.renamed'
    | 'api_token.expiry_scheduled'
    | 'api_token.expired'
    | 'api_token.activated'
    | 'api_token.deleted'
    | 'environment.created'
    | 'environment.renamed'
    | 'environment.deleted'
    | 'webhook_subscription.created'
    | 'webhook_subscription.deleted'
    | 'webhook_subscription.target_url_changed'
    | 'webhook_subscription.enabled'
    | 'webhook_subscription.disabled'
    | 'webhook_subscription.events.updated'
    | 'webhook_subscription.phone_numbers.updated'
    | 'webhook_subscription.routing_headers_set'
    | 'webhook_subscription.routing_headers_cleared'
    | 'team_member.added'
    | 'team_member.signed_in'
    | 'team_member.signed_out';

  /**
   * Partner identifier. Present on all webhooks for cross-referencing.
   */
  partner_id: string;

  /**
   * Trace ID for debugging and correlation across systems.
   */
  trace_id: string;

  /**
   * Date-based webhook payload version. Determined by the `?version=` query
   * parameter in your webhook subscription URL. If no version parameter is
   * specified, defaults based on subscription creation date.
   */
  webhook_version: string;
}

export namespace PhoneNumberLineTypeUpdatedWebhookEvent {
  /**
   * Payload for phone_number.line_type_updated webhook events
   */
  export interface Data {
    /**
     * When the line type changed
     */
    changed_at: string;

    /**
     * The line type after the change
     */
    new_line_type: 'iMessage' | 'RCS';

    /**
     * Phone number in E.164 format
     */
    phone_number: string;

    /**
     * The line type before the change
     */
    previous_line_type: 'iMessage' | 'RCS';
  }
}

export interface ConnectionCreatedWebhookEvent {
  /**
   * API version for the webhook payload format
   */
  api_version: string;

  /**
   * When the event was created
   */
  created_at: string;

  /**
   * The payment request, as returned by
   * `GET /v3/payment_requests/{paymentRequestId}`.
   */
  data: ConnectionCreatedWebhookEvent.Data;

  /**
   * Unique identifier for this event (for deduplication)
   */
  event_id: string;

  event_type:
    | 'payment.succeeded'
    | 'payment.canceled'
    | 'payment.expired'
    | 'message.sent'
    | 'message.received'
    | 'message.read'
    | 'message.delivered'
    | 'message.failed'
    | 'message.edited'
    | 'reaction.added'
    | 'reaction.removed'
    | 'poll.received'
    | 'poll.failed'
    | 'poll.sent'
    | 'poll.delivered'
    | 'poll.read'
    | 'poll.updated'
    | 'poll.vote.added'
    | 'poll.vote.removed'
    | 'poll.reaction.added'
    | 'participant.added'
    | 'participant.removed'
    | 'chat.created'
    | 'chat.group_name_updated'
    | 'chat.group_icon_updated'
    | 'chat.group_name_update_failed'
    | 'chat.group_icon_update_failed'
    | 'chat.background_updated'
    | 'chat.background_update_failed'
    | 'chat.typing_indicator.started'
    | 'chat.typing_indicator.stopped'
    | 'phone_number.status_updated'
    | 'phone_number.assigned'
    | 'phone_number.released'
    | 'phone_number.line_type_updated'
    | 'contact_card.received'
    | 'location.sharing.started'
    | 'location.sharing.stopped'
    | 'payment.declined'
    | 'payment.authorized'
    | 'connection.created'
    | 'connection.revoked'
    | 'zero_day_retention.updated'
    | 'phone_number.forwarding_updated'
    | 'environment.line_moved'
    | 'contact_card.created'
    | 'contact_card.updated'
    | 'contact_card.deleted'
    | 'api_token.created'
    | 'api_token.renamed'
    | 'api_token.expiry_scheduled'
    | 'api_token.expired'
    | 'api_token.activated'
    | 'api_token.deleted'
    | 'environment.created'
    | 'environment.renamed'
    | 'environment.deleted'
    | 'webhook_subscription.created'
    | 'webhook_subscription.deleted'
    | 'webhook_subscription.target_url_changed'
    | 'webhook_subscription.enabled'
    | 'webhook_subscription.disabled'
    | 'webhook_subscription.events.updated'
    | 'webhook_subscription.phone_numbers.updated'
    | 'webhook_subscription.routing_headers_set'
    | 'webhook_subscription.routing_headers_cleared'
    | 'team_member.added'
    | 'team_member.signed_in'
    | 'team_member.signed_out';

  /**
   * Partner identifier. Present on all webhooks for cross-referencing.
   */
  partner_id: string;

  /**
   * Trace ID for debugging and correlation across systems.
   */
  trace_id: string;

  /**
   * Date-based webhook payload version. Determined by the `?version=` query
   * parameter in your webhook subscription URL. If no version parameter is
   * specified, defaults based on subscription creation date.
   */
  webhook_version: string;
}

export namespace ConnectionCreatedWebhookEvent {
  /**
   * The payment request, as returned by
   * `GET /v3/payment_requests/{paymentRequestId}`.
   */
  export interface Data {
    /**
     * The payment request id.
     */
    id: string;

    /**
     * What was charged at checkout, in the currency's minor units. In `subscription`
     * mode this is the first invoice's total — all items after any discounts are
     * applied.
     */
    amount: number;

    /**
     * URL the recipient opens to pay
     * (`https://zero.linqapp.com/pay/{slug}?session=...`).
     */
    checkout_url: string;

    created_at: string;

    currency: string;

    object: string;

    status: 'succeeded' | 'failed' | 'canceled' | 'expired';

    description?: string;

    /**
     * Subscription mode — the discount Stripe applied, read back from the coupon.
     * Absent when none was applied.
     */
    discount?: Data.Discount;

    /**
     * Subscription mode — how often the subscription renews.
     */
    interval?: 'day' | 'week' | 'month' | 'year';

    /**
     * Subscription mode — intervals per renewal.
     */
    interval_count?: number;

    metadata?: { [key: string]: string };

    /**
     * Whether the request collected a one-time charge or started a subscription.
     */
    mode?: 'payment' | 'subscription';

    /**
     * Natural-rail join keys, present when `rail: natural`.
     */
    natural?: Data.Natural;

    /**
     * Subscription mode — the recurring price subscribed to.
     */
    price_id?: string;

    /**
     * Subscription mode — units of the price subscribed to.
     */
    quantity?: number;

    /**
     * The rail this request settled on.
     */
    rail?: 'stripe' | 'natural';

    /**
     * Ids of the Stripe objects on your connected account — join keys into your own
     * Stripe Dashboard/API. Manage a subscription's post-checkout lifecycle with
     * `subscription_id`.
     */
    stripe?: Data.Stripe;

    /**
     * Subscription mode — when the free trial ends and the first charge happens. On a
     * trial request, `payment.succeeded` means the payment method was collected ($0
     * moved).
     */
    trial_end?: string;

    updated_at?: string;
  }

  export namespace Data {
    /**
     * Subscription mode — the discount Stripe applied, read back from the coupon.
     * Absent when none was applied.
     */
    export interface Discount {
      coupon?: string;

      /**
       * Name of the coupon/promo code displayed to customers.
       */
      label?: string;

      promotion_code?: string;
    }

    /**
     * Natural-rail join keys, present when `rail: natural`.
     */
    export interface Natural {
      /**
       * The Natural payment request (`prq_...`).
       */
      payment_request_id?: string;

      /**
       * The settled transaction (`txn_...`).
       */
      transaction_id?: string;
    }

    /**
     * Ids of the Stripe objects on your connected account — join keys into your own
     * Stripe Dashboard/API. Manage a subscription's post-checkout lifecycle with
     * `subscription_id`.
     */
    export interface Stripe {
      /**
       * The Customer the request is attached to (`cus_...`). Always set in subscription
       * mode; set in payment mode only when the request was created with a
       * `customer_id`.
       */
      customer_id?: string;

      /**
       * The PaymentIntent collected at checkout (`pi_...`).
       */
      payment_intent_id?: string;

      /**
       * Subscription mode — the Subscription (`sub_...`).
       */
      subscription_id?: string;
    }
  }
}

export interface ConnectionRevokedWebhookEvent {
  /**
   * API version for the webhook payload format
   */
  api_version: string;

  /**
   * When the event was created
   */
  created_at: string;

  /**
   * The payment request, as returned by
   * `GET /v3/payment_requests/{paymentRequestId}`.
   */
  data: ConnectionRevokedWebhookEvent.Data;

  /**
   * Unique identifier for this event (for deduplication)
   */
  event_id: string;

  event_type:
    | 'payment.succeeded'
    | 'payment.canceled'
    | 'payment.expired'
    | 'message.sent'
    | 'message.received'
    | 'message.read'
    | 'message.delivered'
    | 'message.failed'
    | 'message.edited'
    | 'reaction.added'
    | 'reaction.removed'
    | 'poll.received'
    | 'poll.failed'
    | 'poll.sent'
    | 'poll.delivered'
    | 'poll.read'
    | 'poll.updated'
    | 'poll.vote.added'
    | 'poll.vote.removed'
    | 'poll.reaction.added'
    | 'participant.added'
    | 'participant.removed'
    | 'chat.created'
    | 'chat.group_name_updated'
    | 'chat.group_icon_updated'
    | 'chat.group_name_update_failed'
    | 'chat.group_icon_update_failed'
    | 'chat.background_updated'
    | 'chat.background_update_failed'
    | 'chat.typing_indicator.started'
    | 'chat.typing_indicator.stopped'
    | 'phone_number.status_updated'
    | 'phone_number.assigned'
    | 'phone_number.released'
    | 'phone_number.line_type_updated'
    | 'contact_card.received'
    | 'location.sharing.started'
    | 'location.sharing.stopped'
    | 'payment.declined'
    | 'payment.authorized'
    | 'connection.created'
    | 'connection.revoked'
    | 'zero_day_retention.updated'
    | 'phone_number.forwarding_updated'
    | 'environment.line_moved'
    | 'contact_card.created'
    | 'contact_card.updated'
    | 'contact_card.deleted'
    | 'api_token.created'
    | 'api_token.renamed'
    | 'api_token.expiry_scheduled'
    | 'api_token.expired'
    | 'api_token.activated'
    | 'api_token.deleted'
    | 'environment.created'
    | 'environment.renamed'
    | 'environment.deleted'
    | 'webhook_subscription.created'
    | 'webhook_subscription.deleted'
    | 'webhook_subscription.target_url_changed'
    | 'webhook_subscription.enabled'
    | 'webhook_subscription.disabled'
    | 'webhook_subscription.events.updated'
    | 'webhook_subscription.phone_numbers.updated'
    | 'webhook_subscription.routing_headers_set'
    | 'webhook_subscription.routing_headers_cleared'
    | 'team_member.added'
    | 'team_member.signed_in'
    | 'team_member.signed_out';

  /**
   * Partner identifier. Present on all webhooks for cross-referencing.
   */
  partner_id: string;

  /**
   * Trace ID for debugging and correlation across systems.
   */
  trace_id: string;

  /**
   * Date-based webhook payload version. Determined by the `?version=` query
   * parameter in your webhook subscription URL. If no version parameter is
   * specified, defaults based on subscription creation date.
   */
  webhook_version: string;
}

export namespace ConnectionRevokedWebhookEvent {
  /**
   * The payment request, as returned by
   * `GET /v3/payment_requests/{paymentRequestId}`.
   */
  export interface Data {
    /**
     * The payment request id.
     */
    id: string;

    /**
     * What was charged at checkout, in the currency's minor units. In `subscription`
     * mode this is the first invoice's total — all items after any discounts are
     * applied.
     */
    amount: number;

    /**
     * URL the recipient opens to pay
     * (`https://zero.linqapp.com/pay/{slug}?session=...`).
     */
    checkout_url: string;

    created_at: string;

    currency: string;

    object: string;

    status: 'succeeded' | 'failed' | 'canceled' | 'expired';

    description?: string;

    /**
     * Subscription mode — the discount Stripe applied, read back from the coupon.
     * Absent when none was applied.
     */
    discount?: Data.Discount;

    /**
     * Subscription mode — how often the subscription renews.
     */
    interval?: 'day' | 'week' | 'month' | 'year';

    /**
     * Subscription mode — intervals per renewal.
     */
    interval_count?: number;

    metadata?: { [key: string]: string };

    /**
     * Whether the request collected a one-time charge or started a subscription.
     */
    mode?: 'payment' | 'subscription';

    /**
     * Natural-rail join keys, present when `rail: natural`.
     */
    natural?: Data.Natural;

    /**
     * Subscription mode — the recurring price subscribed to.
     */
    price_id?: string;

    /**
     * Subscription mode — units of the price subscribed to.
     */
    quantity?: number;

    /**
     * The rail this request settled on.
     */
    rail?: 'stripe' | 'natural';

    /**
     * Ids of the Stripe objects on your connected account — join keys into your own
     * Stripe Dashboard/API. Manage a subscription's post-checkout lifecycle with
     * `subscription_id`.
     */
    stripe?: Data.Stripe;

    /**
     * Subscription mode — when the free trial ends and the first charge happens. On a
     * trial request, `payment.succeeded` means the payment method was collected ($0
     * moved).
     */
    trial_end?: string;

    updated_at?: string;
  }

  export namespace Data {
    /**
     * Subscription mode — the discount Stripe applied, read back from the coupon.
     * Absent when none was applied.
     */
    export interface Discount {
      coupon?: string;

      /**
       * Name of the coupon/promo code displayed to customers.
       */
      label?: string;

      promotion_code?: string;
    }

    /**
     * Natural-rail join keys, present when `rail: natural`.
     */
    export interface Natural {
      /**
       * The Natural payment request (`prq_...`).
       */
      payment_request_id?: string;

      /**
       * The settled transaction (`txn_...`).
       */
      transaction_id?: string;
    }

    /**
     * Ids of the Stripe objects on your connected account — join keys into your own
     * Stripe Dashboard/API. Manage a subscription's post-checkout lifecycle with
     * `subscription_id`.
     */
    export interface Stripe {
      /**
       * The Customer the request is attached to (`cus_...`). Always set in subscription
       * mode; set in payment mode only when the request was created with a
       * `customer_id`.
       */
      customer_id?: string;

      /**
       * The PaymentIntent collected at checkout (`pi_...`).
       */
      payment_intent_id?: string;

      /**
       * Subscription mode — the Subscription (`sub_...`).
       */
      subscription_id?: string;
    }
  }
}

export interface LocationSharingStartedWebhookEvent {
  /**
   * API version for the webhook payload format
   */
  api_version: string;

  /**
   * When the event was created
   */
  created_at: string;

  data: LocationSharingStartedWebhookEvent.Data;

  /**
   * Unique identifier for this event (for deduplication)
   */
  event_id: string;

  event_type:
    | 'location.sharing.started'
    | 'message.sent'
    | 'message.received'
    | 'message.read'
    | 'message.delivered'
    | 'message.failed'
    | 'message.edited'
    | 'reaction.added'
    | 'reaction.removed'
    | 'poll.received'
    | 'poll.failed'
    | 'poll.sent'
    | 'poll.delivered'
    | 'poll.read'
    | 'poll.updated'
    | 'poll.vote.added'
    | 'poll.vote.removed'
    | 'poll.reaction.added'
    | 'participant.added'
    | 'participant.removed'
    | 'chat.created'
    | 'chat.group_name_updated'
    | 'chat.group_icon_updated'
    | 'chat.group_name_update_failed'
    | 'chat.group_icon_update_failed'
    | 'chat.background_updated'
    | 'chat.background_update_failed'
    | 'chat.typing_indicator.started'
    | 'chat.typing_indicator.stopped'
    | 'phone_number.status_updated'
    | 'phone_number.assigned'
    | 'phone_number.released'
    | 'phone_number.line_type_updated'
    | 'contact_card.received'
    | 'location.sharing.stopped'
    | 'payment.succeeded'
    | 'payment.canceled'
    | 'payment.expired'
    | 'payment.declined'
    | 'payment.authorized'
    | 'connection.created'
    | 'connection.revoked'
    | 'zero_day_retention.updated'
    | 'phone_number.forwarding_updated'
    | 'environment.line_moved'
    | 'contact_card.created'
    | 'contact_card.updated'
    | 'contact_card.deleted'
    | 'api_token.created'
    | 'api_token.renamed'
    | 'api_token.expiry_scheduled'
    | 'api_token.expired'
    | 'api_token.activated'
    | 'api_token.deleted'
    | 'environment.created'
    | 'environment.renamed'
    | 'environment.deleted'
    | 'webhook_subscription.created'
    | 'webhook_subscription.deleted'
    | 'webhook_subscription.target_url_changed'
    | 'webhook_subscription.enabled'
    | 'webhook_subscription.disabled'
    | 'webhook_subscription.events.updated'
    | 'webhook_subscription.phone_numbers.updated'
    | 'webhook_subscription.routing_headers_set'
    | 'webhook_subscription.routing_headers_cleared'
    | 'team_member.added'
    | 'team_member.signed_in'
    | 'team_member.signed_out';

  /**
   * Partner identifier. Present on all webhooks for cross-referencing.
   */
  partner_id: string;

  /**
   * Trace ID for debugging and correlation across systems.
   */
  trace_id: string;

  /**
   * Date-based webhook payload version. Determined by the `?version=` query
   * parameter in your webhook subscription URL. If no version parameter is
   * specified, defaults based on subscription creation date.
   */
  webhook_version: string;
}

export namespace LocationSharingStartedWebhookEvent {
  export interface Data {
    /**
     * When location sharing started. Always present: falls back to when the share was
     * first observed if the device reported no start time.
     */
    began_at: string | null;

    /**
     * The chat this share was first sent to. Location sharing is per-contact rather
     * than per-chat, so the location may also be visible in other chats with the same
     * handle; this identifies where the share originated and does not change if the
     * contact later shares into another chat. Null when the originating chat could not
     * be determined.
     */
    chat_id: string | null;

    /**
     * When location sharing will expire. Null when sharing indefinitely.
     */
    ends_at: string | null;

    /**
     * Phone number of the person sharing their location
     */
    shared_by: string;

    /**
     * Your phone number receiving the location
     */
    shared_with: string;
  }
}

export interface LocationSharingStoppedWebhookEvent {
  /**
   * API version for the webhook payload format
   */
  api_version: string;

  /**
   * When the event was created
   */
  created_at: string;

  data: LocationSharingStoppedWebhookEvent.Data;

  /**
   * Unique identifier for this event (for deduplication)
   */
  event_id: string;

  event_type:
    | 'location.sharing.stopped'
    | 'message.sent'
    | 'message.received'
    | 'message.read'
    | 'message.delivered'
    | 'message.failed'
    | 'message.edited'
    | 'reaction.added'
    | 'reaction.removed'
    | 'poll.received'
    | 'poll.failed'
    | 'poll.sent'
    | 'poll.delivered'
    | 'poll.read'
    | 'poll.updated'
    | 'poll.vote.added'
    | 'poll.vote.removed'
    | 'poll.reaction.added'
    | 'participant.added'
    | 'participant.removed'
    | 'chat.created'
    | 'chat.group_name_updated'
    | 'chat.group_icon_updated'
    | 'chat.group_name_update_failed'
    | 'chat.group_icon_update_failed'
    | 'chat.background_updated'
    | 'chat.background_update_failed'
    | 'chat.typing_indicator.started'
    | 'chat.typing_indicator.stopped'
    | 'phone_number.status_updated'
    | 'phone_number.assigned'
    | 'phone_number.released'
    | 'phone_number.line_type_updated'
    | 'contact_card.received'
    | 'location.sharing.started'
    | 'payment.succeeded'
    | 'payment.canceled'
    | 'payment.expired'
    | 'payment.declined'
    | 'payment.authorized'
    | 'connection.created'
    | 'connection.revoked'
    | 'zero_day_retention.updated'
    | 'phone_number.forwarding_updated'
    | 'environment.line_moved'
    | 'contact_card.created'
    | 'contact_card.updated'
    | 'contact_card.deleted'
    | 'api_token.created'
    | 'api_token.renamed'
    | 'api_token.expiry_scheduled'
    | 'api_token.expired'
    | 'api_token.activated'
    | 'api_token.deleted'
    | 'environment.created'
    | 'environment.renamed'
    | 'environment.deleted'
    | 'webhook_subscription.created'
    | 'webhook_subscription.deleted'
    | 'webhook_subscription.target_url_changed'
    | 'webhook_subscription.enabled'
    | 'webhook_subscription.disabled'
    | 'webhook_subscription.events.updated'
    | 'webhook_subscription.phone_numbers.updated'
    | 'webhook_subscription.routing_headers_set'
    | 'webhook_subscription.routing_headers_cleared'
    | 'team_member.added'
    | 'team_member.signed_in'
    | 'team_member.signed_out';

  /**
   * Partner identifier. Present on all webhooks for cross-referencing.
   */
  partner_id: string;

  /**
   * Trace ID for debugging and correlation across systems.
   */
  trace_id: string;

  /**
   * Date-based webhook payload version. Determined by the `?version=` query
   * parameter in your webhook subscription URL. If no version parameter is
   * specified, defaults based on subscription creation date.
   */
  webhook_version: string;
}

export namespace LocationSharingStoppedWebhookEvent {
  export interface Data {
    /**
     * When the sharing session started, matching began_at on its started event. Always
     * present.
     */
    began_at: string | null;

    /**
     * The chat the ended share was first sent to, matching the chat_id on its started
     * event. Sharing always stops for the contact as a whole, never for a single chat,
     * so this is the session's origin rather than the chat it stopped in. Null when
     * the originating chat could not be determined.
     */
    chat_id: string | null;

    /**
     * When the sharing session was observed to stop.
     */
    ended_at: string;

    /**
     * Phone number of the person who stopped sharing
     */
    shared_by: string;

    /**
     * Your phone number that was receiving the location
     */
    shared_with: string;
  }
}

export interface PaymentAuthorizedWebhookEvent {
  /**
   * API version for the webhook payload format
   */
  api_version: string;

  /**
   * When the event was created
   */
  created_at: string;

  /**
   * The payment request, as returned by
   * `GET /v3/payment_requests/{paymentRequestId}`.
   */
  data: PaymentAuthorizedWebhookEvent.Data;

  /**
   * Unique identifier for this event (for deduplication)
   */
  event_id: string;

  event_type:
    | 'payment.succeeded'
    | 'payment.canceled'
    | 'payment.expired'
    | 'message.sent'
    | 'message.received'
    | 'message.read'
    | 'message.delivered'
    | 'message.failed'
    | 'message.edited'
    | 'reaction.added'
    | 'reaction.removed'
    | 'poll.received'
    | 'poll.failed'
    | 'poll.sent'
    | 'poll.delivered'
    | 'poll.read'
    | 'poll.updated'
    | 'poll.vote.added'
    | 'poll.vote.removed'
    | 'poll.reaction.added'
    | 'participant.added'
    | 'participant.removed'
    | 'chat.created'
    | 'chat.group_name_updated'
    | 'chat.group_icon_updated'
    | 'chat.group_name_update_failed'
    | 'chat.group_icon_update_failed'
    | 'chat.background_updated'
    | 'chat.background_update_failed'
    | 'chat.typing_indicator.started'
    | 'chat.typing_indicator.stopped'
    | 'phone_number.status_updated'
    | 'phone_number.assigned'
    | 'phone_number.released'
    | 'phone_number.line_type_updated'
    | 'contact_card.received'
    | 'location.sharing.started'
    | 'location.sharing.stopped'
    | 'payment.declined'
    | 'payment.authorized'
    | 'connection.created'
    | 'connection.revoked'
    | 'zero_day_retention.updated'
    | 'phone_number.forwarding_updated'
    | 'environment.line_moved'
    | 'contact_card.created'
    | 'contact_card.updated'
    | 'contact_card.deleted'
    | 'api_token.created'
    | 'api_token.renamed'
    | 'api_token.expiry_scheduled'
    | 'api_token.expired'
    | 'api_token.activated'
    | 'api_token.deleted'
    | 'environment.created'
    | 'environment.renamed'
    | 'environment.deleted'
    | 'webhook_subscription.created'
    | 'webhook_subscription.deleted'
    | 'webhook_subscription.target_url_changed'
    | 'webhook_subscription.enabled'
    | 'webhook_subscription.disabled'
    | 'webhook_subscription.events.updated'
    | 'webhook_subscription.phone_numbers.updated'
    | 'webhook_subscription.routing_headers_set'
    | 'webhook_subscription.routing_headers_cleared'
    | 'team_member.added'
    | 'team_member.signed_in'
    | 'team_member.signed_out';

  /**
   * Partner identifier. Present on all webhooks for cross-referencing.
   */
  partner_id: string;

  /**
   * Trace ID for debugging and correlation across systems.
   */
  trace_id: string;

  /**
   * Date-based webhook payload version. Determined by the `?version=` query
   * parameter in your webhook subscription URL. If no version parameter is
   * specified, defaults based on subscription creation date.
   */
  webhook_version: string;
}

export namespace PaymentAuthorizedWebhookEvent {
  /**
   * The payment request, as returned by
   * `GET /v3/payment_requests/{paymentRequestId}`.
   */
  export interface Data {
    /**
     * The payment request id.
     */
    id: string;

    /**
     * What was charged at checkout, in the currency's minor units. In `subscription`
     * mode this is the first invoice's total — all items after any discounts are
     * applied.
     */
    amount: number;

    /**
     * URL the recipient opens to pay
     * (`https://zero.linqapp.com/pay/{slug}?session=...`).
     */
    checkout_url: string;

    created_at: string;

    currency: string;

    object: string;

    status: 'succeeded' | 'failed' | 'canceled' | 'expired';

    description?: string;

    /**
     * Subscription mode — the discount Stripe applied, read back from the coupon.
     * Absent when none was applied.
     */
    discount?: Data.Discount;

    /**
     * Subscription mode — how often the subscription renews.
     */
    interval?: 'day' | 'week' | 'month' | 'year';

    /**
     * Subscription mode — intervals per renewal.
     */
    interval_count?: number;

    metadata?: { [key: string]: string };

    /**
     * Whether the request collected a one-time charge or started a subscription.
     */
    mode?: 'payment' | 'subscription';

    /**
     * Natural-rail join keys, present when `rail: natural`.
     */
    natural?: Data.Natural;

    /**
     * Subscription mode — the recurring price subscribed to.
     */
    price_id?: string;

    /**
     * Subscription mode — units of the price subscribed to.
     */
    quantity?: number;

    /**
     * The rail this request settled on.
     */
    rail?: 'stripe' | 'natural';

    /**
     * Ids of the Stripe objects on your connected account — join keys into your own
     * Stripe Dashboard/API. Manage a subscription's post-checkout lifecycle with
     * `subscription_id`.
     */
    stripe?: Data.Stripe;

    /**
     * Subscription mode — when the free trial ends and the first charge happens. On a
     * trial request, `payment.succeeded` means the payment method was collected ($0
     * moved).
     */
    trial_end?: string;

    updated_at?: string;
  }

  export namespace Data {
    /**
     * Subscription mode — the discount Stripe applied, read back from the coupon.
     * Absent when none was applied.
     */
    export interface Discount {
      coupon?: string;

      /**
       * Name of the coupon/promo code displayed to customers.
       */
      label?: string;

      promotion_code?: string;
    }

    /**
     * Natural-rail join keys, present when `rail: natural`.
     */
    export interface Natural {
      /**
       * The Natural payment request (`prq_...`).
       */
      payment_request_id?: string;

      /**
       * The settled transaction (`txn_...`).
       */
      transaction_id?: string;
    }

    /**
     * Ids of the Stripe objects on your connected account — join keys into your own
     * Stripe Dashboard/API. Manage a subscription's post-checkout lifecycle with
     * `subscription_id`.
     */
    export interface Stripe {
      /**
       * The Customer the request is attached to (`cus_...`). Always set in subscription
       * mode; set in payment mode only when the request was created with a
       * `customer_id`.
       */
      customer_id?: string;

      /**
       * The PaymentIntent collected at checkout (`pi_...`).
       */
      payment_intent_id?: string;

      /**
       * Subscription mode — the Subscription (`sub_...`).
       */
      subscription_id?: string;
    }
  }
}

export interface PaymentCanceledWebhookEvent {
  /**
   * API version for the webhook payload format
   */
  api_version: string;

  /**
   * When the event was created
   */
  created_at: string;

  /**
   * The payment request, as returned by
   * `GET /v3/payment_requests/{paymentRequestId}`.
   */
  data: PaymentCanceledWebhookEvent.Data;

  /**
   * Unique identifier for this event (for deduplication)
   */
  event_id: string;

  event_type:
    | 'payment.succeeded'
    | 'payment.canceled'
    | 'payment.expired'
    | 'message.sent'
    | 'message.received'
    | 'message.read'
    | 'message.delivered'
    | 'message.failed'
    | 'message.edited'
    | 'reaction.added'
    | 'reaction.removed'
    | 'poll.received'
    | 'poll.failed'
    | 'poll.sent'
    | 'poll.delivered'
    | 'poll.read'
    | 'poll.updated'
    | 'poll.vote.added'
    | 'poll.vote.removed'
    | 'poll.reaction.added'
    | 'participant.added'
    | 'participant.removed'
    | 'chat.created'
    | 'chat.group_name_updated'
    | 'chat.group_icon_updated'
    | 'chat.group_name_update_failed'
    | 'chat.group_icon_update_failed'
    | 'chat.background_updated'
    | 'chat.background_update_failed'
    | 'chat.typing_indicator.started'
    | 'chat.typing_indicator.stopped'
    | 'phone_number.status_updated'
    | 'phone_number.assigned'
    | 'phone_number.released'
    | 'phone_number.line_type_updated'
    | 'contact_card.received'
    | 'location.sharing.started'
    | 'location.sharing.stopped'
    | 'payment.declined'
    | 'payment.authorized'
    | 'connection.created'
    | 'connection.revoked'
    | 'zero_day_retention.updated'
    | 'phone_number.forwarding_updated'
    | 'environment.line_moved'
    | 'contact_card.created'
    | 'contact_card.updated'
    | 'contact_card.deleted'
    | 'api_token.created'
    | 'api_token.renamed'
    | 'api_token.expiry_scheduled'
    | 'api_token.expired'
    | 'api_token.activated'
    | 'api_token.deleted'
    | 'environment.created'
    | 'environment.renamed'
    | 'environment.deleted'
    | 'webhook_subscription.created'
    | 'webhook_subscription.deleted'
    | 'webhook_subscription.target_url_changed'
    | 'webhook_subscription.enabled'
    | 'webhook_subscription.disabled'
    | 'webhook_subscription.events.updated'
    | 'webhook_subscription.phone_numbers.updated'
    | 'webhook_subscription.routing_headers_set'
    | 'webhook_subscription.routing_headers_cleared'
    | 'team_member.added'
    | 'team_member.signed_in'
    | 'team_member.signed_out';

  /**
   * Partner identifier. Present on all webhooks for cross-referencing.
   */
  partner_id: string;

  /**
   * Trace ID for debugging and correlation across systems.
   */
  trace_id: string;

  /**
   * Date-based webhook payload version. Determined by the `?version=` query
   * parameter in your webhook subscription URL. If no version parameter is
   * specified, defaults based on subscription creation date.
   */
  webhook_version: string;
}

export namespace PaymentCanceledWebhookEvent {
  /**
   * The payment request, as returned by
   * `GET /v3/payment_requests/{paymentRequestId}`.
   */
  export interface Data {
    /**
     * The payment request id.
     */
    id: string;

    /**
     * What was charged at checkout, in the currency's minor units. In `subscription`
     * mode this is the first invoice's total — all items after any discounts are
     * applied.
     */
    amount: number;

    /**
     * URL the recipient opens to pay
     * (`https://zero.linqapp.com/pay/{slug}?session=...`).
     */
    checkout_url: string;

    created_at: string;

    currency: string;

    object: string;

    status: 'succeeded' | 'failed' | 'canceled' | 'expired';

    description?: string;

    /**
     * Subscription mode — the discount Stripe applied, read back from the coupon.
     * Absent when none was applied.
     */
    discount?: Data.Discount;

    /**
     * Subscription mode — how often the subscription renews.
     */
    interval?: 'day' | 'week' | 'month' | 'year';

    /**
     * Subscription mode — intervals per renewal.
     */
    interval_count?: number;

    metadata?: { [key: string]: string };

    /**
     * Whether the request collected a one-time charge or started a subscription.
     */
    mode?: 'payment' | 'subscription';

    /**
     * Natural-rail join keys, present when `rail: natural`.
     */
    natural?: Data.Natural;

    /**
     * Subscription mode — the recurring price subscribed to.
     */
    price_id?: string;

    /**
     * Subscription mode — units of the price subscribed to.
     */
    quantity?: number;

    /**
     * The rail this request settled on.
     */
    rail?: 'stripe' | 'natural';

    /**
     * Ids of the Stripe objects on your connected account — join keys into your own
     * Stripe Dashboard/API. Manage a subscription's post-checkout lifecycle with
     * `subscription_id`.
     */
    stripe?: Data.Stripe;

    /**
     * Subscription mode — when the free trial ends and the first charge happens. On a
     * trial request, `payment.succeeded` means the payment method was collected ($0
     * moved).
     */
    trial_end?: string;

    updated_at?: string;
  }

  export namespace Data {
    /**
     * Subscription mode — the discount Stripe applied, read back from the coupon.
     * Absent when none was applied.
     */
    export interface Discount {
      coupon?: string;

      /**
       * Name of the coupon/promo code displayed to customers.
       */
      label?: string;

      promotion_code?: string;
    }

    /**
     * Natural-rail join keys, present when `rail: natural`.
     */
    export interface Natural {
      /**
       * The Natural payment request (`prq_...`).
       */
      payment_request_id?: string;

      /**
       * The settled transaction (`txn_...`).
       */
      transaction_id?: string;
    }

    /**
     * Ids of the Stripe objects on your connected account — join keys into your own
     * Stripe Dashboard/API. Manage a subscription's post-checkout lifecycle with
     * `subscription_id`.
     */
    export interface Stripe {
      /**
       * The Customer the request is attached to (`cus_...`). Always set in subscription
       * mode; set in payment mode only when the request was created with a
       * `customer_id`.
       */
      customer_id?: string;

      /**
       * The PaymentIntent collected at checkout (`pi_...`).
       */
      payment_intent_id?: string;

      /**
       * Subscription mode — the Subscription (`sub_...`).
       */
      subscription_id?: string;
    }
  }
}

export interface PaymentDeclinedWebhookEvent {
  /**
   * API version for the webhook payload format
   */
  api_version: string;

  /**
   * When the event was created
   */
  created_at: string;

  /**
   * The payment request, as returned by
   * `GET /v3/payment_requests/{paymentRequestId}`.
   */
  data: PaymentDeclinedWebhookEvent.Data;

  /**
   * Unique identifier for this event (for deduplication)
   */
  event_id: string;

  event_type:
    | 'payment.succeeded'
    | 'payment.canceled'
    | 'payment.expired'
    | 'message.sent'
    | 'message.received'
    | 'message.read'
    | 'message.delivered'
    | 'message.failed'
    | 'message.edited'
    | 'reaction.added'
    | 'reaction.removed'
    | 'poll.received'
    | 'poll.failed'
    | 'poll.sent'
    | 'poll.delivered'
    | 'poll.read'
    | 'poll.updated'
    | 'poll.vote.added'
    | 'poll.vote.removed'
    | 'poll.reaction.added'
    | 'participant.added'
    | 'participant.removed'
    | 'chat.created'
    | 'chat.group_name_updated'
    | 'chat.group_icon_updated'
    | 'chat.group_name_update_failed'
    | 'chat.group_icon_update_failed'
    | 'chat.background_updated'
    | 'chat.background_update_failed'
    | 'chat.typing_indicator.started'
    | 'chat.typing_indicator.stopped'
    | 'phone_number.status_updated'
    | 'phone_number.assigned'
    | 'phone_number.released'
    | 'phone_number.line_type_updated'
    | 'contact_card.received'
    | 'location.sharing.started'
    | 'location.sharing.stopped'
    | 'payment.declined'
    | 'payment.authorized'
    | 'connection.created'
    | 'connection.revoked'
    | 'zero_day_retention.updated'
    | 'phone_number.forwarding_updated'
    | 'environment.line_moved'
    | 'contact_card.created'
    | 'contact_card.updated'
    | 'contact_card.deleted'
    | 'api_token.created'
    | 'api_token.renamed'
    | 'api_token.expiry_scheduled'
    | 'api_token.expired'
    | 'api_token.activated'
    | 'api_token.deleted'
    | 'environment.created'
    | 'environment.renamed'
    | 'environment.deleted'
    | 'webhook_subscription.created'
    | 'webhook_subscription.deleted'
    | 'webhook_subscription.target_url_changed'
    | 'webhook_subscription.enabled'
    | 'webhook_subscription.disabled'
    | 'webhook_subscription.events.updated'
    | 'webhook_subscription.phone_numbers.updated'
    | 'webhook_subscription.routing_headers_set'
    | 'webhook_subscription.routing_headers_cleared'
    | 'team_member.added'
    | 'team_member.signed_in'
    | 'team_member.signed_out';

  /**
   * Partner identifier. Present on all webhooks for cross-referencing.
   */
  partner_id: string;

  /**
   * Trace ID for debugging and correlation across systems.
   */
  trace_id: string;

  /**
   * Date-based webhook payload version. Determined by the `?version=` query
   * parameter in your webhook subscription URL. If no version parameter is
   * specified, defaults based on subscription creation date.
   */
  webhook_version: string;
}

export namespace PaymentDeclinedWebhookEvent {
  /**
   * The payment request, as returned by
   * `GET /v3/payment_requests/{paymentRequestId}`.
   */
  export interface Data {
    /**
     * The payment request id.
     */
    id: string;

    /**
     * What was charged at checkout, in the currency's minor units. In `subscription`
     * mode this is the first invoice's total — all items after any discounts are
     * applied.
     */
    amount: number;

    /**
     * URL the recipient opens to pay
     * (`https://zero.linqapp.com/pay/{slug}?session=...`).
     */
    checkout_url: string;

    created_at: string;

    currency: string;

    object: string;

    status: 'succeeded' | 'failed' | 'canceled' | 'expired';

    description?: string;

    /**
     * Subscription mode — the discount Stripe applied, read back from the coupon.
     * Absent when none was applied.
     */
    discount?: Data.Discount;

    /**
     * Subscription mode — how often the subscription renews.
     */
    interval?: 'day' | 'week' | 'month' | 'year';

    /**
     * Subscription mode — intervals per renewal.
     */
    interval_count?: number;

    metadata?: { [key: string]: string };

    /**
     * Whether the request collected a one-time charge or started a subscription.
     */
    mode?: 'payment' | 'subscription';

    /**
     * Natural-rail join keys, present when `rail: natural`.
     */
    natural?: Data.Natural;

    /**
     * Subscription mode — the recurring price subscribed to.
     */
    price_id?: string;

    /**
     * Subscription mode — units of the price subscribed to.
     */
    quantity?: number;

    /**
     * The rail this request settled on.
     */
    rail?: 'stripe' | 'natural';

    /**
     * Ids of the Stripe objects on your connected account — join keys into your own
     * Stripe Dashboard/API. Manage a subscription's post-checkout lifecycle with
     * `subscription_id`.
     */
    stripe?: Data.Stripe;

    /**
     * Subscription mode — when the free trial ends and the first charge happens. On a
     * trial request, `payment.succeeded` means the payment method was collected ($0
     * moved).
     */
    trial_end?: string;

    updated_at?: string;
  }

  export namespace Data {
    /**
     * Subscription mode — the discount Stripe applied, read back from the coupon.
     * Absent when none was applied.
     */
    export interface Discount {
      coupon?: string;

      /**
       * Name of the coupon/promo code displayed to customers.
       */
      label?: string;

      promotion_code?: string;
    }

    /**
     * Natural-rail join keys, present when `rail: natural`.
     */
    export interface Natural {
      /**
       * The Natural payment request (`prq_...`).
       */
      payment_request_id?: string;

      /**
       * The settled transaction (`txn_...`).
       */
      transaction_id?: string;
    }

    /**
     * Ids of the Stripe objects on your connected account — join keys into your own
     * Stripe Dashboard/API. Manage a subscription's post-checkout lifecycle with
     * `subscription_id`.
     */
    export interface Stripe {
      /**
       * The Customer the request is attached to (`cus_...`). Always set in subscription
       * mode; set in payment mode only when the request was created with a
       * `customer_id`.
       */
      customer_id?: string;

      /**
       * The PaymentIntent collected at checkout (`pi_...`).
       */
      payment_intent_id?: string;

      /**
       * Subscription mode — the Subscription (`sub_...`).
       */
      subscription_id?: string;
    }
  }
}

export interface PaymentExpiredWebhookEvent {
  /**
   * API version for the webhook payload format
   */
  api_version: string;

  /**
   * When the event was created
   */
  created_at: string;

  /**
   * The payment request, as returned by
   * `GET /v3/payment_requests/{paymentRequestId}`.
   */
  data: PaymentExpiredWebhookEvent.Data;

  /**
   * Unique identifier for this event (for deduplication)
   */
  event_id: string;

  event_type:
    | 'payment.succeeded'
    | 'payment.canceled'
    | 'payment.expired'
    | 'message.sent'
    | 'message.received'
    | 'message.read'
    | 'message.delivered'
    | 'message.failed'
    | 'message.edited'
    | 'reaction.added'
    | 'reaction.removed'
    | 'poll.received'
    | 'poll.failed'
    | 'poll.sent'
    | 'poll.delivered'
    | 'poll.read'
    | 'poll.updated'
    | 'poll.vote.added'
    | 'poll.vote.removed'
    | 'poll.reaction.added'
    | 'participant.added'
    | 'participant.removed'
    | 'chat.created'
    | 'chat.group_name_updated'
    | 'chat.group_icon_updated'
    | 'chat.group_name_update_failed'
    | 'chat.group_icon_update_failed'
    | 'chat.background_updated'
    | 'chat.background_update_failed'
    | 'chat.typing_indicator.started'
    | 'chat.typing_indicator.stopped'
    | 'phone_number.status_updated'
    | 'phone_number.assigned'
    | 'phone_number.released'
    | 'phone_number.line_type_updated'
    | 'contact_card.received'
    | 'location.sharing.started'
    | 'location.sharing.stopped'
    | 'payment.declined'
    | 'payment.authorized'
    | 'connection.created'
    | 'connection.revoked'
    | 'zero_day_retention.updated'
    | 'phone_number.forwarding_updated'
    | 'environment.line_moved'
    | 'contact_card.created'
    | 'contact_card.updated'
    | 'contact_card.deleted'
    | 'api_token.created'
    | 'api_token.renamed'
    | 'api_token.expiry_scheduled'
    | 'api_token.expired'
    | 'api_token.activated'
    | 'api_token.deleted'
    | 'environment.created'
    | 'environment.renamed'
    | 'environment.deleted'
    | 'webhook_subscription.created'
    | 'webhook_subscription.deleted'
    | 'webhook_subscription.target_url_changed'
    | 'webhook_subscription.enabled'
    | 'webhook_subscription.disabled'
    | 'webhook_subscription.events.updated'
    | 'webhook_subscription.phone_numbers.updated'
    | 'webhook_subscription.routing_headers_set'
    | 'webhook_subscription.routing_headers_cleared'
    | 'team_member.added'
    | 'team_member.signed_in'
    | 'team_member.signed_out';

  /**
   * Partner identifier. Present on all webhooks for cross-referencing.
   */
  partner_id: string;

  /**
   * Trace ID for debugging and correlation across systems.
   */
  trace_id: string;

  /**
   * Date-based webhook payload version. Determined by the `?version=` query
   * parameter in your webhook subscription URL. If no version parameter is
   * specified, defaults based on subscription creation date.
   */
  webhook_version: string;
}

export namespace PaymentExpiredWebhookEvent {
  /**
   * The payment request, as returned by
   * `GET /v3/payment_requests/{paymentRequestId}`.
   */
  export interface Data {
    /**
     * The payment request id.
     */
    id: string;

    /**
     * What was charged at checkout, in the currency's minor units. In `subscription`
     * mode this is the first invoice's total — all items after any discounts are
     * applied.
     */
    amount: number;

    /**
     * URL the recipient opens to pay
     * (`https://zero.linqapp.com/pay/{slug}?session=...`).
     */
    checkout_url: string;

    created_at: string;

    currency: string;

    object: string;

    status: 'succeeded' | 'failed' | 'canceled' | 'expired';

    description?: string;

    /**
     * Subscription mode — the discount Stripe applied, read back from the coupon.
     * Absent when none was applied.
     */
    discount?: Data.Discount;

    /**
     * Subscription mode — how often the subscription renews.
     */
    interval?: 'day' | 'week' | 'month' | 'year';

    /**
     * Subscription mode — intervals per renewal.
     */
    interval_count?: number;

    metadata?: { [key: string]: string };

    /**
     * Whether the request collected a one-time charge or started a subscription.
     */
    mode?: 'payment' | 'subscription';

    /**
     * Natural-rail join keys, present when `rail: natural`.
     */
    natural?: Data.Natural;

    /**
     * Subscription mode — the recurring price subscribed to.
     */
    price_id?: string;

    /**
     * Subscription mode — units of the price subscribed to.
     */
    quantity?: number;

    /**
     * The rail this request settled on.
     */
    rail?: 'stripe' | 'natural';

    /**
     * Ids of the Stripe objects on your connected account — join keys into your own
     * Stripe Dashboard/API. Manage a subscription's post-checkout lifecycle with
     * `subscription_id`.
     */
    stripe?: Data.Stripe;

    /**
     * Subscription mode — when the free trial ends and the first charge happens. On a
     * trial request, `payment.succeeded` means the payment method was collected ($0
     * moved).
     */
    trial_end?: string;

    updated_at?: string;
  }

  export namespace Data {
    /**
     * Subscription mode — the discount Stripe applied, read back from the coupon.
     * Absent when none was applied.
     */
    export interface Discount {
      coupon?: string;

      /**
       * Name of the coupon/promo code displayed to customers.
       */
      label?: string;

      promotion_code?: string;
    }

    /**
     * Natural-rail join keys, present when `rail: natural`.
     */
    export interface Natural {
      /**
       * The Natural payment request (`prq_...`).
       */
      payment_request_id?: string;

      /**
       * The settled transaction (`txn_...`).
       */
      transaction_id?: string;
    }

    /**
     * Ids of the Stripe objects on your connected account — join keys into your own
     * Stripe Dashboard/API. Manage a subscription's post-checkout lifecycle with
     * `subscription_id`.
     */
    export interface Stripe {
      /**
       * The Customer the request is attached to (`cus_...`). Always set in subscription
       * mode; set in payment mode only when the request was created with a
       * `customer_id`.
       */
      customer_id?: string;

      /**
       * The PaymentIntent collected at checkout (`pi_...`).
       */
      payment_intent_id?: string;

      /**
       * Subscription mode — the Subscription (`sub_...`).
       */
      subscription_id?: string;
    }
  }
}

export interface PaymentSucceededWebhookEvent {
  /**
   * API version for the webhook payload format
   */
  api_version: string;

  /**
   * When the event was created
   */
  created_at: string;

  /**
   * The payment request, as returned by
   * `GET /v3/payment_requests/{paymentRequestId}`.
   */
  data: PaymentSucceededWebhookEvent.Data;

  /**
   * Unique identifier for this event (for deduplication)
   */
  event_id: string;

  event_type:
    | 'payment.succeeded'
    | 'payment.canceled'
    | 'payment.expired'
    | 'message.sent'
    | 'message.received'
    | 'message.read'
    | 'message.delivered'
    | 'message.failed'
    | 'message.edited'
    | 'reaction.added'
    | 'reaction.removed'
    | 'poll.received'
    | 'poll.failed'
    | 'poll.sent'
    | 'poll.delivered'
    | 'poll.read'
    | 'poll.updated'
    | 'poll.vote.added'
    | 'poll.vote.removed'
    | 'poll.reaction.added'
    | 'participant.added'
    | 'participant.removed'
    | 'chat.created'
    | 'chat.group_name_updated'
    | 'chat.group_icon_updated'
    | 'chat.group_name_update_failed'
    | 'chat.group_icon_update_failed'
    | 'chat.background_updated'
    | 'chat.background_update_failed'
    | 'chat.typing_indicator.started'
    | 'chat.typing_indicator.stopped'
    | 'phone_number.status_updated'
    | 'phone_number.assigned'
    | 'phone_number.released'
    | 'phone_number.line_type_updated'
    | 'contact_card.received'
    | 'location.sharing.started'
    | 'location.sharing.stopped'
    | 'payment.declined'
    | 'payment.authorized'
    | 'connection.created'
    | 'connection.revoked'
    | 'zero_day_retention.updated'
    | 'phone_number.forwarding_updated'
    | 'environment.line_moved'
    | 'contact_card.created'
    | 'contact_card.updated'
    | 'contact_card.deleted'
    | 'api_token.created'
    | 'api_token.renamed'
    | 'api_token.expiry_scheduled'
    | 'api_token.expired'
    | 'api_token.activated'
    | 'api_token.deleted'
    | 'environment.created'
    | 'environment.renamed'
    | 'environment.deleted'
    | 'webhook_subscription.created'
    | 'webhook_subscription.deleted'
    | 'webhook_subscription.target_url_changed'
    | 'webhook_subscription.enabled'
    | 'webhook_subscription.disabled'
    | 'webhook_subscription.events.updated'
    | 'webhook_subscription.phone_numbers.updated'
    | 'webhook_subscription.routing_headers_set'
    | 'webhook_subscription.routing_headers_cleared'
    | 'team_member.added'
    | 'team_member.signed_in'
    | 'team_member.signed_out';

  /**
   * Partner identifier. Present on all webhooks for cross-referencing.
   */
  partner_id: string;

  /**
   * Trace ID for debugging and correlation across systems.
   */
  trace_id: string;

  /**
   * Date-based webhook payload version. Determined by the `?version=` query
   * parameter in your webhook subscription URL. If no version parameter is
   * specified, defaults based on subscription creation date.
   */
  webhook_version: string;
}

export namespace PaymentSucceededWebhookEvent {
  /**
   * The payment request, as returned by
   * `GET /v3/payment_requests/{paymentRequestId}`.
   */
  export interface Data {
    /**
     * The payment request id.
     */
    id: string;

    /**
     * What was charged at checkout, in the currency's minor units. In `subscription`
     * mode this is the first invoice's total — all items after any discounts are
     * applied.
     */
    amount: number;

    /**
     * URL the recipient opens to pay
     * (`https://zero.linqapp.com/pay/{slug}?session=...`).
     */
    checkout_url: string;

    created_at: string;

    currency: string;

    object: string;

    status: 'succeeded' | 'failed' | 'canceled' | 'expired';

    description?: string;

    /**
     * Subscription mode — the discount Stripe applied, read back from the coupon.
     * Absent when none was applied.
     */
    discount?: Data.Discount;

    /**
     * Subscription mode — how often the subscription renews.
     */
    interval?: 'day' | 'week' | 'month' | 'year';

    /**
     * Subscription mode — intervals per renewal.
     */
    interval_count?: number;

    metadata?: { [key: string]: string };

    /**
     * Whether the request collected a one-time charge or started a subscription.
     */
    mode?: 'payment' | 'subscription';

    /**
     * Natural-rail join keys, present when `rail: natural`.
     */
    natural?: Data.Natural;

    /**
     * Subscription mode — the recurring price subscribed to.
     */
    price_id?: string;

    /**
     * Subscription mode — units of the price subscribed to.
     */
    quantity?: number;

    /**
     * The rail this request settled on.
     */
    rail?: 'stripe' | 'natural';

    /**
     * Ids of the Stripe objects on your connected account — join keys into your own
     * Stripe Dashboard/API. Manage a subscription's post-checkout lifecycle with
     * `subscription_id`.
     */
    stripe?: Data.Stripe;

    /**
     * Subscription mode — when the free trial ends and the first charge happens. On a
     * trial request, `payment.succeeded` means the payment method was collected ($0
     * moved).
     */
    trial_end?: string;

    updated_at?: string;
  }

  export namespace Data {
    /**
     * Subscription mode — the discount Stripe applied, read back from the coupon.
     * Absent when none was applied.
     */
    export interface Discount {
      coupon?: string;

      /**
       * Name of the coupon/promo code displayed to customers.
       */
      label?: string;

      promotion_code?: string;
    }

    /**
     * Natural-rail join keys, present when `rail: natural`.
     */
    export interface Natural {
      /**
       * The Natural payment request (`prq_...`).
       */
      payment_request_id?: string;

      /**
       * The settled transaction (`txn_...`).
       */
      transaction_id?: string;
    }

    /**
     * Ids of the Stripe objects on your connected account — join keys into your own
     * Stripe Dashboard/API. Manage a subscription's post-checkout lifecycle with
     * `subscription_id`.
     */
    export interface Stripe {
      /**
       * The Customer the request is attached to (`cus_...`). Always set in subscription
       * mode; set in payment mode only when the request was created with a
       * `customer_id`.
       */
      customer_id?: string;

      /**
       * The PaymentIntent collected at checkout (`pi_...`).
       */
      payment_intent_id?: string;

      /**
       * Subscription mode — the Subscription (`sub_...`).
       */
      subscription_id?: string;
    }
  }
}

/**
 * Webhook payload for account events. One event type per kind of account change.
 * `event_id` is the same on every retry and on every subscription the event is
 * delivered to; use it to deduplicate. `created_at` is when the webhook was
 * created and `data.occurred_at` when the change happened. Events are not
 * guaranteed to arrive in order. Delivery is best-effort: if a delivery still
 * fails after retries, the change remains on your Activity page. Changes to
 * webhook subscriptions are account events too, so a subscription to
 * `webhook_subscription.*` events receives an event about the subscription that
 * was just created or edited.
 */
export interface ZeroDayRetentionUpdatedWebhookEvent {
  /**
   * API version for the webhook payload format
   */
  api_version: string;

  /**
   * When the event was created
   */
  created_at: string;

  /**
   * A change on your account, the same change shown on your Activity page. Every
   * event carries `summary`, `occurred_at`, `actor` and `origin`. The object fields
   * (`api_token`, `webhook_subscription`, `environment`, `contact_card`,
   * `phone_number`, `team_member`) identify what changed; on update events `change`
   * describes the transition. Created and deleted events carry only the object that
   * was created or deleted. Fields are absent when they don't apply; `null` appears
   * only inside `change`.
   */
  data: ZeroDayRetentionUpdatedWebhookEvent.Data;

  /**
   * Unique identifier for this event (for deduplication)
   */
  event_id: string;

  event_type:
    | 'zero_day_retention.updated'
    | 'phone_number.forwarding_updated'
    | 'environment.line_moved'
    | 'contact_card.created'
    | 'contact_card.updated'
    | 'contact_card.deleted'
    | 'api_token.created'
    | 'api_token.renamed'
    | 'api_token.expiry_scheduled'
    | 'api_token.expired'
    | 'api_token.activated'
    | 'api_token.deleted'
    | 'environment.created'
    | 'environment.renamed'
    | 'environment.deleted'
    | 'webhook_subscription.created'
    | 'webhook_subscription.deleted'
    | 'webhook_subscription.target_url_changed'
    | 'webhook_subscription.enabled'
    | 'webhook_subscription.disabled'
    | 'webhook_subscription.events.updated'
    | 'webhook_subscription.phone_numbers.updated'
    | 'webhook_subscription.routing_headers_set'
    | 'webhook_subscription.routing_headers_cleared'
    | 'team_member.added'
    | 'team_member.signed_in'
    | 'team_member.signed_out'
    | 'message.sent'
    | 'message.received'
    | 'message.read'
    | 'message.delivered'
    | 'message.failed'
    | 'message.edited'
    | 'reaction.added'
    | 'reaction.removed'
    | 'poll.received'
    | 'poll.failed'
    | 'poll.sent'
    | 'poll.delivered'
    | 'poll.read'
    | 'poll.updated'
    | 'poll.vote.added'
    | 'poll.vote.removed'
    | 'poll.reaction.added'
    | 'participant.added'
    | 'participant.removed'
    | 'chat.created'
    | 'chat.group_name_updated'
    | 'chat.group_icon_updated'
    | 'chat.group_name_update_failed'
    | 'chat.group_icon_update_failed'
    | 'chat.background_updated'
    | 'chat.background_update_failed'
    | 'chat.typing_indicator.started'
    | 'chat.typing_indicator.stopped'
    | 'phone_number.status_updated'
    | 'phone_number.assigned'
    | 'phone_number.released'
    | 'phone_number.line_type_updated'
    | 'contact_card.received'
    | 'location.sharing.started'
    | 'location.sharing.stopped'
    | 'payment.succeeded'
    | 'payment.canceled'
    | 'payment.expired'
    | 'payment.declined'
    | 'payment.authorized'
    | 'connection.created'
    | 'connection.revoked';

  /**
   * Partner identifier. Present on all webhooks for cross-referencing.
   */
  partner_id: string;

  /**
   * Trace ID for debugging and correlation across systems.
   */
  trace_id: string;

  /**
   * Date-based webhook payload version. Determined by the `?version=` query
   * parameter in your webhook subscription URL. If no version parameter is
   * specified, defaults based on subscription creation date.
   */
  webhook_version: string;
}

export namespace ZeroDayRetentionUpdatedWebhookEvent {
  /**
   * A change on your account, the same change shown on your Activity page. Every
   * event carries `summary`, `occurred_at`, `actor` and `origin`. The object fields
   * (`api_token`, `webhook_subscription`, `environment`, `contact_card`,
   * `phone_number`, `team_member`) identify what changed; on update events `change`
   * describes the transition. Created and deleted events carry only the object that
   * was created or deleted. Fields are absent when they don't apply; `null` appears
   * only inside `change`.
   */
  export interface Data {
    /**
     * Who made the change. `team_member` carries the member's id, name and email;
     * other types carry no identity. `system` is a change made by Linq, matching
     * "System" on your Activity page. `unknown` means the actor could not be
     * identified.
     */
    actor: Data.Actor;

    /**
     * When the change happened.
     */
    occurred_at: string;

    /**
     * Where the change was made.
     */
    origin: 'dashboard' | 'api' | 'linq';

    /**
     * Human-readable label, identical to the Activity page. For display only; the
     * wording may change without a new webhook version.
     */
    summary: string;

    /**
     * The API token that changed.
     */
    api_token?: Data.APIToken;

    /**
     * The transition an update event describes: `from` is the value before and `to`
     * the value after. Present only on update events (`*.updated`, `*.renamed`,
     * `*_changed`, `api_token.expiry_scheduled`, `environment.line_moved`,
     * `webhook_subscription.routing_headers_*`); created, deleted, enabled, disabled,
     * expired and activated events never carry it. `null` means none: `to: null` means
     * cleared and `from: null` means first set. The value type depends on the event
     * and is given in each event's description. `contact_card.updated` uses
     * `first_name`, `last_name` and `image_url` instead of `from` and `to`, each
     * present only when that field changed.
     */
    change?: Data.Change;

    /**
     * The contact card that changed.
     */
    contact_card?: Data.ContactCard;

    /**
     * An environment, identified by name. Production is
     * `{"name": "Production", "type": "environment"}`; a named environment you created
     * (e.g. "Staging") looks the same shape, just with its own name.
     */
    environment?: Data.Environment;

    /**
     * Lines moved to Production when an environment was deleted.
     */
    lines_moved_to_production?: number;

    /**
     * How the team member signed in. `code` is a one-time code sent by email or text.
     * Only on `team_member.signed_in`.
     */
    method?: 'code' | 'sso' | 'google' | 'apple' | 'linkedin';

    /**
     * The line the change is about, in E.164 format.
     */
    phone_number?: string;

    /**
     * The team member the event is about.
     */
    team_member?: Data.TeamMember;

    /**
     * API tokens revoked when an environment was deleted.
     */
    tokens_revoked?: number;

    /**
     * The webhook subscription that changed.
     */
    webhook_subscription?: Data.WebhookSubscription;
  }

  export namespace Data {
    /**
     * Who made the change. `team_member` carries the member's id, name and email;
     * other types carry no identity. `system` is a change made by Linq, matching
     * "System" on your Activity page. `unknown` means the actor could not be
     * identified.
     */
    export interface Actor {
      type: 'team_member' | 'api' | 'system' | 'unknown';

      /**
       * Team member's user ID. Only for `team_member`.
       */
      id?: string;

      /**
       * Team member's email. Only for `team_member`.
       */
      email?: string;

      /**
       * Team member's name. Only for `team_member`.
       */
      name?: string;
    }

    /**
     * The API token that changed.
     */
    export interface APIToken {
      id: string;

      /**
       * When the token expires; null if it never does.
       */
      expires_at: string | null;

      /**
       * The token's visible prefix.
       */
      token_prefix: string;

      /**
       * Absent when the token has no name.
       */
      name?: string;
    }

    /**
     * The transition an update event describes: `from` is the value before and `to`
     * the value after. Present only on update events (`*.updated`, `*.renamed`,
     * `*_changed`, `api_token.expiry_scheduled`, `environment.line_moved`,
     * `webhook_subscription.routing_headers_*`); created, deleted, enabled, disabled,
     * expired and activated events never carry it. `null` means none: `to: null` means
     * cleared and `from: null` means first set. The value type depends on the event
     * and is given in each event's description. `contact_card.updated` uses
     * `first_name`, `last_name` and `image_url` instead of `from` and `to`, each
     * present only when that field changed.
     */
    export interface Change {
      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      first_name?: Change.FirstName;

      /**
       * The value before the change; null when there was none.
       */
      from?: unknown;

      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      image_url?: Change.ImageURL;

      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      last_name?: Change.LastName;

      /**
       * The value after the change; null when it was cleared.
       */
      to?: unknown;
    }

    export namespace Change {
      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      export interface FirstName {
        /**
         * The value before the change; null when the card had none.
         */
        from: string | null;

        /**
         * The value after the change; null when it was removed.
         */
        to: string | null;
      }

      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      export interface ImageURL {
        /**
         * The value before the change; null when the card had none.
         */
        from: string | null;

        /**
         * The value after the change; null when it was removed.
         */
        to: string | null;
      }

      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      export interface LastName {
        /**
         * The value before the change; null when the card had none.
         */
        from: string | null;

        /**
         * The value after the change; null when it was removed.
         */
        to: string | null;
      }
    }

    /**
     * The contact card that changed.
     */
    export interface ContactCard {
      id: string;

      first_name: string;

      /**
       * Null when the card has no photo.
       */
      image_url: string | null;

      /**
       * Null when the card has no last name.
       */
      last_name: string | null;
    }

    /**
     * An environment, identified by name. Production is
     * `{"name": "Production", "type": "environment"}`; a named environment you created
     * (e.g. "Staging") looks the same shape, just with its own name.
     */
    export interface Environment {
      name: string;

      type: 'environment';
    }

    /**
     * The team member the event is about.
     */
    export interface TeamMember {
      /**
       * The team member's user ID.
       */
      id: string;

      /**
       * Absent when the member has no name.
       */
      name?: string;

      /**
       * Role the member joined with. Only on `team_member.added`.
       */
      role?: 'admin' | 'manager' | 'member';
    }

    /**
     * The webhook subscription that changed.
     */
    export interface WebhookSubscription {
      id: string;

      /**
       * Event types it listens for. Only on `webhook_subscription.created`.
       */
      events?: Array<string>;

      /**
       * Sent without credentials, query string or fragment.
       */
      target_url?: string;
    }
  }
}

/**
 * Webhook payload for account events. One event type per kind of account change.
 * `event_id` is the same on every retry and on every subscription the event is
 * delivered to; use it to deduplicate. `created_at` is when the webhook was
 * created and `data.occurred_at` when the change happened. Events are not
 * guaranteed to arrive in order. Delivery is best-effort: if a delivery still
 * fails after retries, the change remains on your Activity page. Changes to
 * webhook subscriptions are account events too, so a subscription to
 * `webhook_subscription.*` events receives an event about the subscription that
 * was just created or edited.
 */
export interface PhoneNumberForwardingUpdatedWebhookEvent {
  /**
   * API version for the webhook payload format
   */
  api_version: string;

  /**
   * When the event was created
   */
  created_at: string;

  /**
   * A change on your account, the same change shown on your Activity page. Every
   * event carries `summary`, `occurred_at`, `actor` and `origin`. The object fields
   * (`api_token`, `webhook_subscription`, `environment`, `contact_card`,
   * `phone_number`, `team_member`) identify what changed; on update events `change`
   * describes the transition. Created and deleted events carry only the object that
   * was created or deleted. Fields are absent when they don't apply; `null` appears
   * only inside `change`.
   */
  data: PhoneNumberForwardingUpdatedWebhookEvent.Data;

  /**
   * Unique identifier for this event (for deduplication)
   */
  event_id: string;

  event_type:
    | 'zero_day_retention.updated'
    | 'phone_number.forwarding_updated'
    | 'environment.line_moved'
    | 'contact_card.created'
    | 'contact_card.updated'
    | 'contact_card.deleted'
    | 'api_token.created'
    | 'api_token.renamed'
    | 'api_token.expiry_scheduled'
    | 'api_token.expired'
    | 'api_token.activated'
    | 'api_token.deleted'
    | 'environment.created'
    | 'environment.renamed'
    | 'environment.deleted'
    | 'webhook_subscription.created'
    | 'webhook_subscription.deleted'
    | 'webhook_subscription.target_url_changed'
    | 'webhook_subscription.enabled'
    | 'webhook_subscription.disabled'
    | 'webhook_subscription.events.updated'
    | 'webhook_subscription.phone_numbers.updated'
    | 'webhook_subscription.routing_headers_set'
    | 'webhook_subscription.routing_headers_cleared'
    | 'team_member.added'
    | 'team_member.signed_in'
    | 'team_member.signed_out'
    | 'message.sent'
    | 'message.received'
    | 'message.read'
    | 'message.delivered'
    | 'message.failed'
    | 'message.edited'
    | 'reaction.added'
    | 'reaction.removed'
    | 'poll.received'
    | 'poll.failed'
    | 'poll.sent'
    | 'poll.delivered'
    | 'poll.read'
    | 'poll.updated'
    | 'poll.vote.added'
    | 'poll.vote.removed'
    | 'poll.reaction.added'
    | 'participant.added'
    | 'participant.removed'
    | 'chat.created'
    | 'chat.group_name_updated'
    | 'chat.group_icon_updated'
    | 'chat.group_name_update_failed'
    | 'chat.group_icon_update_failed'
    | 'chat.background_updated'
    | 'chat.background_update_failed'
    | 'chat.typing_indicator.started'
    | 'chat.typing_indicator.stopped'
    | 'phone_number.status_updated'
    | 'phone_number.assigned'
    | 'phone_number.released'
    | 'phone_number.line_type_updated'
    | 'contact_card.received'
    | 'location.sharing.started'
    | 'location.sharing.stopped'
    | 'payment.succeeded'
    | 'payment.canceled'
    | 'payment.expired'
    | 'payment.declined'
    | 'payment.authorized'
    | 'connection.created'
    | 'connection.revoked';

  /**
   * Partner identifier. Present on all webhooks for cross-referencing.
   */
  partner_id: string;

  /**
   * Trace ID for debugging and correlation across systems.
   */
  trace_id: string;

  /**
   * Date-based webhook payload version. Determined by the `?version=` query
   * parameter in your webhook subscription URL. If no version parameter is
   * specified, defaults based on subscription creation date.
   */
  webhook_version: string;
}

export namespace PhoneNumberForwardingUpdatedWebhookEvent {
  /**
   * A change on your account, the same change shown on your Activity page. Every
   * event carries `summary`, `occurred_at`, `actor` and `origin`. The object fields
   * (`api_token`, `webhook_subscription`, `environment`, `contact_card`,
   * `phone_number`, `team_member`) identify what changed; on update events `change`
   * describes the transition. Created and deleted events carry only the object that
   * was created or deleted. Fields are absent when they don't apply; `null` appears
   * only inside `change`.
   */
  export interface Data {
    /**
     * Who made the change. `team_member` carries the member's id, name and email;
     * other types carry no identity. `system` is a change made by Linq, matching
     * "System" on your Activity page. `unknown` means the actor could not be
     * identified.
     */
    actor: Data.Actor;

    /**
     * When the change happened.
     */
    occurred_at: string;

    /**
     * Where the change was made.
     */
    origin: 'dashboard' | 'api' | 'linq';

    /**
     * Human-readable label, identical to the Activity page. For display only; the
     * wording may change without a new webhook version.
     */
    summary: string;

    /**
     * The API token that changed.
     */
    api_token?: Data.APIToken;

    /**
     * The transition an update event describes: `from` is the value before and `to`
     * the value after. Present only on update events (`*.updated`, `*.renamed`,
     * `*_changed`, `api_token.expiry_scheduled`, `environment.line_moved`,
     * `webhook_subscription.routing_headers_*`); created, deleted, enabled, disabled,
     * expired and activated events never carry it. `null` means none: `to: null` means
     * cleared and `from: null` means first set. The value type depends on the event
     * and is given in each event's description. `contact_card.updated` uses
     * `first_name`, `last_name` and `image_url` instead of `from` and `to`, each
     * present only when that field changed.
     */
    change?: Data.Change;

    /**
     * The contact card that changed.
     */
    contact_card?: Data.ContactCard;

    /**
     * An environment, identified by name. Production is
     * `{"name": "Production", "type": "environment"}`; a named environment you created
     * (e.g. "Staging") looks the same shape, just with its own name.
     */
    environment?: Data.Environment;

    /**
     * Lines moved to Production when an environment was deleted.
     */
    lines_moved_to_production?: number;

    /**
     * How the team member signed in. `code` is a one-time code sent by email or text.
     * Only on `team_member.signed_in`.
     */
    method?: 'code' | 'sso' | 'google' | 'apple' | 'linkedin';

    /**
     * The line the change is about, in E.164 format.
     */
    phone_number?: string;

    /**
     * The team member the event is about.
     */
    team_member?: Data.TeamMember;

    /**
     * API tokens revoked when an environment was deleted.
     */
    tokens_revoked?: number;

    /**
     * The webhook subscription that changed.
     */
    webhook_subscription?: Data.WebhookSubscription;
  }

  export namespace Data {
    /**
     * Who made the change. `team_member` carries the member's id, name and email;
     * other types carry no identity. `system` is a change made by Linq, matching
     * "System" on your Activity page. `unknown` means the actor could not be
     * identified.
     */
    export interface Actor {
      type: 'team_member' | 'api' | 'system' | 'unknown';

      /**
       * Team member's user ID. Only for `team_member`.
       */
      id?: string;

      /**
       * Team member's email. Only for `team_member`.
       */
      email?: string;

      /**
       * Team member's name. Only for `team_member`.
       */
      name?: string;
    }

    /**
     * The API token that changed.
     */
    export interface APIToken {
      id: string;

      /**
       * When the token expires; null if it never does.
       */
      expires_at: string | null;

      /**
       * The token's visible prefix.
       */
      token_prefix: string;

      /**
       * Absent when the token has no name.
       */
      name?: string;
    }

    /**
     * The transition an update event describes: `from` is the value before and `to`
     * the value after. Present only on update events (`*.updated`, `*.renamed`,
     * `*_changed`, `api_token.expiry_scheduled`, `environment.line_moved`,
     * `webhook_subscription.routing_headers_*`); created, deleted, enabled, disabled,
     * expired and activated events never carry it. `null` means none: `to: null` means
     * cleared and `from: null` means first set. The value type depends on the event
     * and is given in each event's description. `contact_card.updated` uses
     * `first_name`, `last_name` and `image_url` instead of `from` and `to`, each
     * present only when that field changed.
     */
    export interface Change {
      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      first_name?: Change.FirstName;

      /**
       * The value before the change; null when there was none.
       */
      from?: unknown;

      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      image_url?: Change.ImageURL;

      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      last_name?: Change.LastName;

      /**
       * The value after the change; null when it was cleared.
       */
      to?: unknown;
    }

    export namespace Change {
      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      export interface FirstName {
        /**
         * The value before the change; null when the card had none.
         */
        from: string | null;

        /**
         * The value after the change; null when it was removed.
         */
        to: string | null;
      }

      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      export interface ImageURL {
        /**
         * The value before the change; null when the card had none.
         */
        from: string | null;

        /**
         * The value after the change; null when it was removed.
         */
        to: string | null;
      }

      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      export interface LastName {
        /**
         * The value before the change; null when the card had none.
         */
        from: string | null;

        /**
         * The value after the change; null when it was removed.
         */
        to: string | null;
      }
    }

    /**
     * The contact card that changed.
     */
    export interface ContactCard {
      id: string;

      first_name: string;

      /**
       * Null when the card has no photo.
       */
      image_url: string | null;

      /**
       * Null when the card has no last name.
       */
      last_name: string | null;
    }

    /**
     * An environment, identified by name. Production is
     * `{"name": "Production", "type": "environment"}`; a named environment you created
     * (e.g. "Staging") looks the same shape, just with its own name.
     */
    export interface Environment {
      name: string;

      type: 'environment';
    }

    /**
     * The team member the event is about.
     */
    export interface TeamMember {
      /**
       * The team member's user ID.
       */
      id: string;

      /**
       * Absent when the member has no name.
       */
      name?: string;

      /**
       * Role the member joined with. Only on `team_member.added`.
       */
      role?: 'admin' | 'manager' | 'member';
    }

    /**
     * The webhook subscription that changed.
     */
    export interface WebhookSubscription {
      id: string;

      /**
       * Event types it listens for. Only on `webhook_subscription.created`.
       */
      events?: Array<string>;

      /**
       * Sent without credentials, query string or fragment.
       */
      target_url?: string;
    }
  }
}

/**
 * Webhook payload for account events. One event type per kind of account change.
 * `event_id` is the same on every retry and on every subscription the event is
 * delivered to; use it to deduplicate. `created_at` is when the webhook was
 * created and `data.occurred_at` when the change happened. Events are not
 * guaranteed to arrive in order. Delivery is best-effort: if a delivery still
 * fails after retries, the change remains on your Activity page. Changes to
 * webhook subscriptions are account events too, so a subscription to
 * `webhook_subscription.*` events receives an event about the subscription that
 * was just created or edited.
 */
export interface EnvironmentLineMovedWebhookEvent {
  /**
   * API version for the webhook payload format
   */
  api_version: string;

  /**
   * When the event was created
   */
  created_at: string;

  /**
   * A change on your account, the same change shown on your Activity page. Every
   * event carries `summary`, `occurred_at`, `actor` and `origin`. The object fields
   * (`api_token`, `webhook_subscription`, `environment`, `contact_card`,
   * `phone_number`, `team_member`) identify what changed; on update events `change`
   * describes the transition. Created and deleted events carry only the object that
   * was created or deleted. Fields are absent when they don't apply; `null` appears
   * only inside `change`.
   */
  data: EnvironmentLineMovedWebhookEvent.Data;

  /**
   * Unique identifier for this event (for deduplication)
   */
  event_id: string;

  event_type:
    | 'zero_day_retention.updated'
    | 'phone_number.forwarding_updated'
    | 'environment.line_moved'
    | 'contact_card.created'
    | 'contact_card.updated'
    | 'contact_card.deleted'
    | 'api_token.created'
    | 'api_token.renamed'
    | 'api_token.expiry_scheduled'
    | 'api_token.expired'
    | 'api_token.activated'
    | 'api_token.deleted'
    | 'environment.created'
    | 'environment.renamed'
    | 'environment.deleted'
    | 'webhook_subscription.created'
    | 'webhook_subscription.deleted'
    | 'webhook_subscription.target_url_changed'
    | 'webhook_subscription.enabled'
    | 'webhook_subscription.disabled'
    | 'webhook_subscription.events.updated'
    | 'webhook_subscription.phone_numbers.updated'
    | 'webhook_subscription.routing_headers_set'
    | 'webhook_subscription.routing_headers_cleared'
    | 'team_member.added'
    | 'team_member.signed_in'
    | 'team_member.signed_out'
    | 'message.sent'
    | 'message.received'
    | 'message.read'
    | 'message.delivered'
    | 'message.failed'
    | 'message.edited'
    | 'reaction.added'
    | 'reaction.removed'
    | 'poll.received'
    | 'poll.failed'
    | 'poll.sent'
    | 'poll.delivered'
    | 'poll.read'
    | 'poll.updated'
    | 'poll.vote.added'
    | 'poll.vote.removed'
    | 'poll.reaction.added'
    | 'participant.added'
    | 'participant.removed'
    | 'chat.created'
    | 'chat.group_name_updated'
    | 'chat.group_icon_updated'
    | 'chat.group_name_update_failed'
    | 'chat.group_icon_update_failed'
    | 'chat.background_updated'
    | 'chat.background_update_failed'
    | 'chat.typing_indicator.started'
    | 'chat.typing_indicator.stopped'
    | 'phone_number.status_updated'
    | 'phone_number.assigned'
    | 'phone_number.released'
    | 'phone_number.line_type_updated'
    | 'contact_card.received'
    | 'location.sharing.started'
    | 'location.sharing.stopped'
    | 'payment.succeeded'
    | 'payment.canceled'
    | 'payment.expired'
    | 'payment.declined'
    | 'payment.authorized'
    | 'connection.created'
    | 'connection.revoked';

  /**
   * Partner identifier. Present on all webhooks for cross-referencing.
   */
  partner_id: string;

  /**
   * Trace ID for debugging and correlation across systems.
   */
  trace_id: string;

  /**
   * Date-based webhook payload version. Determined by the `?version=` query
   * parameter in your webhook subscription URL. If no version parameter is
   * specified, defaults based on subscription creation date.
   */
  webhook_version: string;
}

export namespace EnvironmentLineMovedWebhookEvent {
  /**
   * A change on your account, the same change shown on your Activity page. Every
   * event carries `summary`, `occurred_at`, `actor` and `origin`. The object fields
   * (`api_token`, `webhook_subscription`, `environment`, `contact_card`,
   * `phone_number`, `team_member`) identify what changed; on update events `change`
   * describes the transition. Created and deleted events carry only the object that
   * was created or deleted. Fields are absent when they don't apply; `null` appears
   * only inside `change`.
   */
  export interface Data {
    /**
     * Who made the change. `team_member` carries the member's id, name and email;
     * other types carry no identity. `system` is a change made by Linq, matching
     * "System" on your Activity page. `unknown` means the actor could not be
     * identified.
     */
    actor: Data.Actor;

    /**
     * When the change happened.
     */
    occurred_at: string;

    /**
     * Where the change was made.
     */
    origin: 'dashboard' | 'api' | 'linq';

    /**
     * Human-readable label, identical to the Activity page. For display only; the
     * wording may change without a new webhook version.
     */
    summary: string;

    /**
     * The API token that changed.
     */
    api_token?: Data.APIToken;

    /**
     * The transition an update event describes: `from` is the value before and `to`
     * the value after. Present only on update events (`*.updated`, `*.renamed`,
     * `*_changed`, `api_token.expiry_scheduled`, `environment.line_moved`,
     * `webhook_subscription.routing_headers_*`); created, deleted, enabled, disabled,
     * expired and activated events never carry it. `null` means none: `to: null` means
     * cleared and `from: null` means first set. The value type depends on the event
     * and is given in each event's description. `contact_card.updated` uses
     * `first_name`, `last_name` and `image_url` instead of `from` and `to`, each
     * present only when that field changed.
     */
    change?: Data.Change;

    /**
     * The contact card that changed.
     */
    contact_card?: Data.ContactCard;

    /**
     * An environment, identified by name. Production is
     * `{"name": "Production", "type": "environment"}`; a named environment you created
     * (e.g. "Staging") looks the same shape, just with its own name.
     */
    environment?: Data.Environment;

    /**
     * Lines moved to Production when an environment was deleted.
     */
    lines_moved_to_production?: number;

    /**
     * How the team member signed in. `code` is a one-time code sent by email or text.
     * Only on `team_member.signed_in`.
     */
    method?: 'code' | 'sso' | 'google' | 'apple' | 'linkedin';

    /**
     * The line the change is about, in E.164 format.
     */
    phone_number?: string;

    /**
     * The team member the event is about.
     */
    team_member?: Data.TeamMember;

    /**
     * API tokens revoked when an environment was deleted.
     */
    tokens_revoked?: number;

    /**
     * The webhook subscription that changed.
     */
    webhook_subscription?: Data.WebhookSubscription;
  }

  export namespace Data {
    /**
     * Who made the change. `team_member` carries the member's id, name and email;
     * other types carry no identity. `system` is a change made by Linq, matching
     * "System" on your Activity page. `unknown` means the actor could not be
     * identified.
     */
    export interface Actor {
      type: 'team_member' | 'api' | 'system' | 'unknown';

      /**
       * Team member's user ID. Only for `team_member`.
       */
      id?: string;

      /**
       * Team member's email. Only for `team_member`.
       */
      email?: string;

      /**
       * Team member's name. Only for `team_member`.
       */
      name?: string;
    }

    /**
     * The API token that changed.
     */
    export interface APIToken {
      id: string;

      /**
       * When the token expires; null if it never does.
       */
      expires_at: string | null;

      /**
       * The token's visible prefix.
       */
      token_prefix: string;

      /**
       * Absent when the token has no name.
       */
      name?: string;
    }

    /**
     * The transition an update event describes: `from` is the value before and `to`
     * the value after. Present only on update events (`*.updated`, `*.renamed`,
     * `*_changed`, `api_token.expiry_scheduled`, `environment.line_moved`,
     * `webhook_subscription.routing_headers_*`); created, deleted, enabled, disabled,
     * expired and activated events never carry it. `null` means none: `to: null` means
     * cleared and `from: null` means first set. The value type depends on the event
     * and is given in each event's description. `contact_card.updated` uses
     * `first_name`, `last_name` and `image_url` instead of `from` and `to`, each
     * present only when that field changed.
     */
    export interface Change {
      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      first_name?: Change.FirstName;

      /**
       * The value before the change; null when there was none.
       */
      from?: unknown;

      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      image_url?: Change.ImageURL;

      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      last_name?: Change.LastName;

      /**
       * The value after the change; null when it was cleared.
       */
      to?: unknown;
    }

    export namespace Change {
      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      export interface FirstName {
        /**
         * The value before the change; null when the card had none.
         */
        from: string | null;

        /**
         * The value after the change; null when it was removed.
         */
        to: string | null;
      }

      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      export interface ImageURL {
        /**
         * The value before the change; null when the card had none.
         */
        from: string | null;

        /**
         * The value after the change; null when it was removed.
         */
        to: string | null;
      }

      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      export interface LastName {
        /**
         * The value before the change; null when the card had none.
         */
        from: string | null;

        /**
         * The value after the change; null when it was removed.
         */
        to: string | null;
      }
    }

    /**
     * The contact card that changed.
     */
    export interface ContactCard {
      id: string;

      first_name: string;

      /**
       * Null when the card has no photo.
       */
      image_url: string | null;

      /**
       * Null when the card has no last name.
       */
      last_name: string | null;
    }

    /**
     * An environment, identified by name. Production is
     * `{"name": "Production", "type": "environment"}`; a named environment you created
     * (e.g. "Staging") looks the same shape, just with its own name.
     */
    export interface Environment {
      name: string;

      type: 'environment';
    }

    /**
     * The team member the event is about.
     */
    export interface TeamMember {
      /**
       * The team member's user ID.
       */
      id: string;

      /**
       * Absent when the member has no name.
       */
      name?: string;

      /**
       * Role the member joined with. Only on `team_member.added`.
       */
      role?: 'admin' | 'manager' | 'member';
    }

    /**
     * The webhook subscription that changed.
     */
    export interface WebhookSubscription {
      id: string;

      /**
       * Event types it listens for. Only on `webhook_subscription.created`.
       */
      events?: Array<string>;

      /**
       * Sent without credentials, query string or fragment.
       */
      target_url?: string;
    }
  }
}

/**
 * Webhook payload for account events. One event type per kind of account change.
 * `event_id` is the same on every retry and on every subscription the event is
 * delivered to; use it to deduplicate. `created_at` is when the webhook was
 * created and `data.occurred_at` when the change happened. Events are not
 * guaranteed to arrive in order. Delivery is best-effort: if a delivery still
 * fails after retries, the change remains on your Activity page. Changes to
 * webhook subscriptions are account events too, so a subscription to
 * `webhook_subscription.*` events receives an event about the subscription that
 * was just created or edited.
 */
export interface ContactCardCreatedWebhookEvent {
  /**
   * API version for the webhook payload format
   */
  api_version: string;

  /**
   * When the event was created
   */
  created_at: string;

  /**
   * A change on your account, the same change shown on your Activity page. Every
   * event carries `summary`, `occurred_at`, `actor` and `origin`. The object fields
   * (`api_token`, `webhook_subscription`, `environment`, `contact_card`,
   * `phone_number`, `team_member`) identify what changed; on update events `change`
   * describes the transition. Created and deleted events carry only the object that
   * was created or deleted. Fields are absent when they don't apply; `null` appears
   * only inside `change`.
   */
  data: ContactCardCreatedWebhookEvent.Data;

  /**
   * Unique identifier for this event (for deduplication)
   */
  event_id: string;

  event_type:
    | 'zero_day_retention.updated'
    | 'phone_number.forwarding_updated'
    | 'environment.line_moved'
    | 'contact_card.created'
    | 'contact_card.updated'
    | 'contact_card.deleted'
    | 'api_token.created'
    | 'api_token.renamed'
    | 'api_token.expiry_scheduled'
    | 'api_token.expired'
    | 'api_token.activated'
    | 'api_token.deleted'
    | 'environment.created'
    | 'environment.renamed'
    | 'environment.deleted'
    | 'webhook_subscription.created'
    | 'webhook_subscription.deleted'
    | 'webhook_subscription.target_url_changed'
    | 'webhook_subscription.enabled'
    | 'webhook_subscription.disabled'
    | 'webhook_subscription.events.updated'
    | 'webhook_subscription.phone_numbers.updated'
    | 'webhook_subscription.routing_headers_set'
    | 'webhook_subscription.routing_headers_cleared'
    | 'team_member.added'
    | 'team_member.signed_in'
    | 'team_member.signed_out'
    | 'message.sent'
    | 'message.received'
    | 'message.read'
    | 'message.delivered'
    | 'message.failed'
    | 'message.edited'
    | 'reaction.added'
    | 'reaction.removed'
    | 'poll.received'
    | 'poll.failed'
    | 'poll.sent'
    | 'poll.delivered'
    | 'poll.read'
    | 'poll.updated'
    | 'poll.vote.added'
    | 'poll.vote.removed'
    | 'poll.reaction.added'
    | 'participant.added'
    | 'participant.removed'
    | 'chat.created'
    | 'chat.group_name_updated'
    | 'chat.group_icon_updated'
    | 'chat.group_name_update_failed'
    | 'chat.group_icon_update_failed'
    | 'chat.background_updated'
    | 'chat.background_update_failed'
    | 'chat.typing_indicator.started'
    | 'chat.typing_indicator.stopped'
    | 'phone_number.status_updated'
    | 'phone_number.assigned'
    | 'phone_number.released'
    | 'phone_number.line_type_updated'
    | 'contact_card.received'
    | 'location.sharing.started'
    | 'location.sharing.stopped'
    | 'payment.succeeded'
    | 'payment.canceled'
    | 'payment.expired'
    | 'payment.declined'
    | 'payment.authorized'
    | 'connection.created'
    | 'connection.revoked';

  /**
   * Partner identifier. Present on all webhooks for cross-referencing.
   */
  partner_id: string;

  /**
   * Trace ID for debugging and correlation across systems.
   */
  trace_id: string;

  /**
   * Date-based webhook payload version. Determined by the `?version=` query
   * parameter in your webhook subscription URL. If no version parameter is
   * specified, defaults based on subscription creation date.
   */
  webhook_version: string;
}

export namespace ContactCardCreatedWebhookEvent {
  /**
   * A change on your account, the same change shown on your Activity page. Every
   * event carries `summary`, `occurred_at`, `actor` and `origin`. The object fields
   * (`api_token`, `webhook_subscription`, `environment`, `contact_card`,
   * `phone_number`, `team_member`) identify what changed; on update events `change`
   * describes the transition. Created and deleted events carry only the object that
   * was created or deleted. Fields are absent when they don't apply; `null` appears
   * only inside `change`.
   */
  export interface Data {
    /**
     * Who made the change. `team_member` carries the member's id, name and email;
     * other types carry no identity. `system` is a change made by Linq, matching
     * "System" on your Activity page. `unknown` means the actor could not be
     * identified.
     */
    actor: Data.Actor;

    /**
     * When the change happened.
     */
    occurred_at: string;

    /**
     * Where the change was made.
     */
    origin: 'dashboard' | 'api' | 'linq';

    /**
     * Human-readable label, identical to the Activity page. For display only; the
     * wording may change without a new webhook version.
     */
    summary: string;

    /**
     * The API token that changed.
     */
    api_token?: Data.APIToken;

    /**
     * The transition an update event describes: `from` is the value before and `to`
     * the value after. Present only on update events (`*.updated`, `*.renamed`,
     * `*_changed`, `api_token.expiry_scheduled`, `environment.line_moved`,
     * `webhook_subscription.routing_headers_*`); created, deleted, enabled, disabled,
     * expired and activated events never carry it. `null` means none: `to: null` means
     * cleared and `from: null` means first set. The value type depends on the event
     * and is given in each event's description. `contact_card.updated` uses
     * `first_name`, `last_name` and `image_url` instead of `from` and `to`, each
     * present only when that field changed.
     */
    change?: Data.Change;

    /**
     * The contact card that changed.
     */
    contact_card?: Data.ContactCard;

    /**
     * An environment, identified by name. Production is
     * `{"name": "Production", "type": "environment"}`; a named environment you created
     * (e.g. "Staging") looks the same shape, just with its own name.
     */
    environment?: Data.Environment;

    /**
     * Lines moved to Production when an environment was deleted.
     */
    lines_moved_to_production?: number;

    /**
     * How the team member signed in. `code` is a one-time code sent by email or text.
     * Only on `team_member.signed_in`.
     */
    method?: 'code' | 'sso' | 'google' | 'apple' | 'linkedin';

    /**
     * The line the change is about, in E.164 format.
     */
    phone_number?: string;

    /**
     * The team member the event is about.
     */
    team_member?: Data.TeamMember;

    /**
     * API tokens revoked when an environment was deleted.
     */
    tokens_revoked?: number;

    /**
     * The webhook subscription that changed.
     */
    webhook_subscription?: Data.WebhookSubscription;
  }

  export namespace Data {
    /**
     * Who made the change. `team_member` carries the member's id, name and email;
     * other types carry no identity. `system` is a change made by Linq, matching
     * "System" on your Activity page. `unknown` means the actor could not be
     * identified.
     */
    export interface Actor {
      type: 'team_member' | 'api' | 'system' | 'unknown';

      /**
       * Team member's user ID. Only for `team_member`.
       */
      id?: string;

      /**
       * Team member's email. Only for `team_member`.
       */
      email?: string;

      /**
       * Team member's name. Only for `team_member`.
       */
      name?: string;
    }

    /**
     * The API token that changed.
     */
    export interface APIToken {
      id: string;

      /**
       * When the token expires; null if it never does.
       */
      expires_at: string | null;

      /**
       * The token's visible prefix.
       */
      token_prefix: string;

      /**
       * Absent when the token has no name.
       */
      name?: string;
    }

    /**
     * The transition an update event describes: `from` is the value before and `to`
     * the value after. Present only on update events (`*.updated`, `*.renamed`,
     * `*_changed`, `api_token.expiry_scheduled`, `environment.line_moved`,
     * `webhook_subscription.routing_headers_*`); created, deleted, enabled, disabled,
     * expired and activated events never carry it. `null` means none: `to: null` means
     * cleared and `from: null` means first set. The value type depends on the event
     * and is given in each event's description. `contact_card.updated` uses
     * `first_name`, `last_name` and `image_url` instead of `from` and `to`, each
     * present only when that field changed.
     */
    export interface Change {
      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      first_name?: Change.FirstName;

      /**
       * The value before the change; null when there was none.
       */
      from?: unknown;

      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      image_url?: Change.ImageURL;

      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      last_name?: Change.LastName;

      /**
       * The value after the change; null when it was cleared.
       */
      to?: unknown;
    }

    export namespace Change {
      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      export interface FirstName {
        /**
         * The value before the change; null when the card had none.
         */
        from: string | null;

        /**
         * The value after the change; null when it was removed.
         */
        to: string | null;
      }

      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      export interface ImageURL {
        /**
         * The value before the change; null when the card had none.
         */
        from: string | null;

        /**
         * The value after the change; null when it was removed.
         */
        to: string | null;
      }

      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      export interface LastName {
        /**
         * The value before the change; null when the card had none.
         */
        from: string | null;

        /**
         * The value after the change; null when it was removed.
         */
        to: string | null;
      }
    }

    /**
     * The contact card that changed.
     */
    export interface ContactCard {
      id: string;

      first_name: string;

      /**
       * Null when the card has no photo.
       */
      image_url: string | null;

      /**
       * Null when the card has no last name.
       */
      last_name: string | null;
    }

    /**
     * An environment, identified by name. Production is
     * `{"name": "Production", "type": "environment"}`; a named environment you created
     * (e.g. "Staging") looks the same shape, just with its own name.
     */
    export interface Environment {
      name: string;

      type: 'environment';
    }

    /**
     * The team member the event is about.
     */
    export interface TeamMember {
      /**
       * The team member's user ID.
       */
      id: string;

      /**
       * Absent when the member has no name.
       */
      name?: string;

      /**
       * Role the member joined with. Only on `team_member.added`.
       */
      role?: 'admin' | 'manager' | 'member';
    }

    /**
     * The webhook subscription that changed.
     */
    export interface WebhookSubscription {
      id: string;

      /**
       * Event types it listens for. Only on `webhook_subscription.created`.
       */
      events?: Array<string>;

      /**
       * Sent without credentials, query string or fragment.
       */
      target_url?: string;
    }
  }
}

/**
 * Webhook payload for account events. One event type per kind of account change.
 * `event_id` is the same on every retry and on every subscription the event is
 * delivered to; use it to deduplicate. `created_at` is when the webhook was
 * created and `data.occurred_at` when the change happened. Events are not
 * guaranteed to arrive in order. Delivery is best-effort: if a delivery still
 * fails after retries, the change remains on your Activity page. Changes to
 * webhook subscriptions are account events too, so a subscription to
 * `webhook_subscription.*` events receives an event about the subscription that
 * was just created or edited.
 */
export interface ContactCardUpdatedWebhookEvent {
  /**
   * API version for the webhook payload format
   */
  api_version: string;

  /**
   * When the event was created
   */
  created_at: string;

  /**
   * A change on your account, the same change shown on your Activity page. Every
   * event carries `summary`, `occurred_at`, `actor` and `origin`. The object fields
   * (`api_token`, `webhook_subscription`, `environment`, `contact_card`,
   * `phone_number`, `team_member`) identify what changed; on update events `change`
   * describes the transition. Created and deleted events carry only the object that
   * was created or deleted. Fields are absent when they don't apply; `null` appears
   * only inside `change`.
   */
  data: ContactCardUpdatedWebhookEvent.Data;

  /**
   * Unique identifier for this event (for deduplication)
   */
  event_id: string;

  event_type:
    | 'zero_day_retention.updated'
    | 'phone_number.forwarding_updated'
    | 'environment.line_moved'
    | 'contact_card.created'
    | 'contact_card.updated'
    | 'contact_card.deleted'
    | 'api_token.created'
    | 'api_token.renamed'
    | 'api_token.expiry_scheduled'
    | 'api_token.expired'
    | 'api_token.activated'
    | 'api_token.deleted'
    | 'environment.created'
    | 'environment.renamed'
    | 'environment.deleted'
    | 'webhook_subscription.created'
    | 'webhook_subscription.deleted'
    | 'webhook_subscription.target_url_changed'
    | 'webhook_subscription.enabled'
    | 'webhook_subscription.disabled'
    | 'webhook_subscription.events.updated'
    | 'webhook_subscription.phone_numbers.updated'
    | 'webhook_subscription.routing_headers_set'
    | 'webhook_subscription.routing_headers_cleared'
    | 'team_member.added'
    | 'team_member.signed_in'
    | 'team_member.signed_out'
    | 'message.sent'
    | 'message.received'
    | 'message.read'
    | 'message.delivered'
    | 'message.failed'
    | 'message.edited'
    | 'reaction.added'
    | 'reaction.removed'
    | 'poll.received'
    | 'poll.failed'
    | 'poll.sent'
    | 'poll.delivered'
    | 'poll.read'
    | 'poll.updated'
    | 'poll.vote.added'
    | 'poll.vote.removed'
    | 'poll.reaction.added'
    | 'participant.added'
    | 'participant.removed'
    | 'chat.created'
    | 'chat.group_name_updated'
    | 'chat.group_icon_updated'
    | 'chat.group_name_update_failed'
    | 'chat.group_icon_update_failed'
    | 'chat.background_updated'
    | 'chat.background_update_failed'
    | 'chat.typing_indicator.started'
    | 'chat.typing_indicator.stopped'
    | 'phone_number.status_updated'
    | 'phone_number.assigned'
    | 'phone_number.released'
    | 'phone_number.line_type_updated'
    | 'contact_card.received'
    | 'location.sharing.started'
    | 'location.sharing.stopped'
    | 'payment.succeeded'
    | 'payment.canceled'
    | 'payment.expired'
    | 'payment.declined'
    | 'payment.authorized'
    | 'connection.created'
    | 'connection.revoked';

  /**
   * Partner identifier. Present on all webhooks for cross-referencing.
   */
  partner_id: string;

  /**
   * Trace ID for debugging and correlation across systems.
   */
  trace_id: string;

  /**
   * Date-based webhook payload version. Determined by the `?version=` query
   * parameter in your webhook subscription URL. If no version parameter is
   * specified, defaults based on subscription creation date.
   */
  webhook_version: string;
}

export namespace ContactCardUpdatedWebhookEvent {
  /**
   * A change on your account, the same change shown on your Activity page. Every
   * event carries `summary`, `occurred_at`, `actor` and `origin`. The object fields
   * (`api_token`, `webhook_subscription`, `environment`, `contact_card`,
   * `phone_number`, `team_member`) identify what changed; on update events `change`
   * describes the transition. Created and deleted events carry only the object that
   * was created or deleted. Fields are absent when they don't apply; `null` appears
   * only inside `change`.
   */
  export interface Data {
    /**
     * Who made the change. `team_member` carries the member's id, name and email;
     * other types carry no identity. `system` is a change made by Linq, matching
     * "System" on your Activity page. `unknown` means the actor could not be
     * identified.
     */
    actor: Data.Actor;

    /**
     * When the change happened.
     */
    occurred_at: string;

    /**
     * Where the change was made.
     */
    origin: 'dashboard' | 'api' | 'linq';

    /**
     * Human-readable label, identical to the Activity page. For display only; the
     * wording may change without a new webhook version.
     */
    summary: string;

    /**
     * The API token that changed.
     */
    api_token?: Data.APIToken;

    /**
     * The transition an update event describes: `from` is the value before and `to`
     * the value after. Present only on update events (`*.updated`, `*.renamed`,
     * `*_changed`, `api_token.expiry_scheduled`, `environment.line_moved`,
     * `webhook_subscription.routing_headers_*`); created, deleted, enabled, disabled,
     * expired and activated events never carry it. `null` means none: `to: null` means
     * cleared and `from: null` means first set. The value type depends on the event
     * and is given in each event's description. `contact_card.updated` uses
     * `first_name`, `last_name` and `image_url` instead of `from` and `to`, each
     * present only when that field changed.
     */
    change?: Data.Change;

    /**
     * The contact card that changed.
     */
    contact_card?: Data.ContactCard;

    /**
     * An environment, identified by name. Production is
     * `{"name": "Production", "type": "environment"}`; a named environment you created
     * (e.g. "Staging") looks the same shape, just with its own name.
     */
    environment?: Data.Environment;

    /**
     * Lines moved to Production when an environment was deleted.
     */
    lines_moved_to_production?: number;

    /**
     * How the team member signed in. `code` is a one-time code sent by email or text.
     * Only on `team_member.signed_in`.
     */
    method?: 'code' | 'sso' | 'google' | 'apple' | 'linkedin';

    /**
     * The line the change is about, in E.164 format.
     */
    phone_number?: string;

    /**
     * The team member the event is about.
     */
    team_member?: Data.TeamMember;

    /**
     * API tokens revoked when an environment was deleted.
     */
    tokens_revoked?: number;

    /**
     * The webhook subscription that changed.
     */
    webhook_subscription?: Data.WebhookSubscription;
  }

  export namespace Data {
    /**
     * Who made the change. `team_member` carries the member's id, name and email;
     * other types carry no identity. `system` is a change made by Linq, matching
     * "System" on your Activity page. `unknown` means the actor could not be
     * identified.
     */
    export interface Actor {
      type: 'team_member' | 'api' | 'system' | 'unknown';

      /**
       * Team member's user ID. Only for `team_member`.
       */
      id?: string;

      /**
       * Team member's email. Only for `team_member`.
       */
      email?: string;

      /**
       * Team member's name. Only for `team_member`.
       */
      name?: string;
    }

    /**
     * The API token that changed.
     */
    export interface APIToken {
      id: string;

      /**
       * When the token expires; null if it never does.
       */
      expires_at: string | null;

      /**
       * The token's visible prefix.
       */
      token_prefix: string;

      /**
       * Absent when the token has no name.
       */
      name?: string;
    }

    /**
     * The transition an update event describes: `from` is the value before and `to`
     * the value after. Present only on update events (`*.updated`, `*.renamed`,
     * `*_changed`, `api_token.expiry_scheduled`, `environment.line_moved`,
     * `webhook_subscription.routing_headers_*`); created, deleted, enabled, disabled,
     * expired and activated events never carry it. `null` means none: `to: null` means
     * cleared and `from: null` means first set. The value type depends on the event
     * and is given in each event's description. `contact_card.updated` uses
     * `first_name`, `last_name` and `image_url` instead of `from` and `to`, each
     * present only when that field changed.
     */
    export interface Change {
      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      first_name?: Change.FirstName;

      /**
       * The value before the change; null when there was none.
       */
      from?: unknown;

      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      image_url?: Change.ImageURL;

      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      last_name?: Change.LastName;

      /**
       * The value after the change; null when it was cleared.
       */
      to?: unknown;
    }

    export namespace Change {
      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      export interface FirstName {
        /**
         * The value before the change; null when the card had none.
         */
        from: string | null;

        /**
         * The value after the change; null when it was removed.
         */
        to: string | null;
      }

      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      export interface ImageURL {
        /**
         * The value before the change; null when the card had none.
         */
        from: string | null;

        /**
         * The value after the change; null when it was removed.
         */
        to: string | null;
      }

      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      export interface LastName {
        /**
         * The value before the change; null when the card had none.
         */
        from: string | null;

        /**
         * The value after the change; null when it was removed.
         */
        to: string | null;
      }
    }

    /**
     * The contact card that changed.
     */
    export interface ContactCard {
      id: string;

      first_name: string;

      /**
       * Null when the card has no photo.
       */
      image_url: string | null;

      /**
       * Null when the card has no last name.
       */
      last_name: string | null;
    }

    /**
     * An environment, identified by name. Production is
     * `{"name": "Production", "type": "environment"}`; a named environment you created
     * (e.g. "Staging") looks the same shape, just with its own name.
     */
    export interface Environment {
      name: string;

      type: 'environment';
    }

    /**
     * The team member the event is about.
     */
    export interface TeamMember {
      /**
       * The team member's user ID.
       */
      id: string;

      /**
       * Absent when the member has no name.
       */
      name?: string;

      /**
       * Role the member joined with. Only on `team_member.added`.
       */
      role?: 'admin' | 'manager' | 'member';
    }

    /**
     * The webhook subscription that changed.
     */
    export interface WebhookSubscription {
      id: string;

      /**
       * Event types it listens for. Only on `webhook_subscription.created`.
       */
      events?: Array<string>;

      /**
       * Sent without credentials, query string or fragment.
       */
      target_url?: string;
    }
  }
}

/**
 * Webhook payload for account events. One event type per kind of account change.
 * `event_id` is the same on every retry and on every subscription the event is
 * delivered to; use it to deduplicate. `created_at` is when the webhook was
 * created and `data.occurred_at` when the change happened. Events are not
 * guaranteed to arrive in order. Delivery is best-effort: if a delivery still
 * fails after retries, the change remains on your Activity page. Changes to
 * webhook subscriptions are account events too, so a subscription to
 * `webhook_subscription.*` events receives an event about the subscription that
 * was just created or edited.
 */
export interface ContactCardDeletedWebhookEvent {
  /**
   * API version for the webhook payload format
   */
  api_version: string;

  /**
   * When the event was created
   */
  created_at: string;

  /**
   * A change on your account, the same change shown on your Activity page. Every
   * event carries `summary`, `occurred_at`, `actor` and `origin`. The object fields
   * (`api_token`, `webhook_subscription`, `environment`, `contact_card`,
   * `phone_number`, `team_member`) identify what changed; on update events `change`
   * describes the transition. Created and deleted events carry only the object that
   * was created or deleted. Fields are absent when they don't apply; `null` appears
   * only inside `change`.
   */
  data: ContactCardDeletedWebhookEvent.Data;

  /**
   * Unique identifier for this event (for deduplication)
   */
  event_id: string;

  event_type:
    | 'zero_day_retention.updated'
    | 'phone_number.forwarding_updated'
    | 'environment.line_moved'
    | 'contact_card.created'
    | 'contact_card.updated'
    | 'contact_card.deleted'
    | 'api_token.created'
    | 'api_token.renamed'
    | 'api_token.expiry_scheduled'
    | 'api_token.expired'
    | 'api_token.activated'
    | 'api_token.deleted'
    | 'environment.created'
    | 'environment.renamed'
    | 'environment.deleted'
    | 'webhook_subscription.created'
    | 'webhook_subscription.deleted'
    | 'webhook_subscription.target_url_changed'
    | 'webhook_subscription.enabled'
    | 'webhook_subscription.disabled'
    | 'webhook_subscription.events.updated'
    | 'webhook_subscription.phone_numbers.updated'
    | 'webhook_subscription.routing_headers_set'
    | 'webhook_subscription.routing_headers_cleared'
    | 'team_member.added'
    | 'team_member.signed_in'
    | 'team_member.signed_out'
    | 'message.sent'
    | 'message.received'
    | 'message.read'
    | 'message.delivered'
    | 'message.failed'
    | 'message.edited'
    | 'reaction.added'
    | 'reaction.removed'
    | 'poll.received'
    | 'poll.failed'
    | 'poll.sent'
    | 'poll.delivered'
    | 'poll.read'
    | 'poll.updated'
    | 'poll.vote.added'
    | 'poll.vote.removed'
    | 'poll.reaction.added'
    | 'participant.added'
    | 'participant.removed'
    | 'chat.created'
    | 'chat.group_name_updated'
    | 'chat.group_icon_updated'
    | 'chat.group_name_update_failed'
    | 'chat.group_icon_update_failed'
    | 'chat.background_updated'
    | 'chat.background_update_failed'
    | 'chat.typing_indicator.started'
    | 'chat.typing_indicator.stopped'
    | 'phone_number.status_updated'
    | 'phone_number.assigned'
    | 'phone_number.released'
    | 'phone_number.line_type_updated'
    | 'contact_card.received'
    | 'location.sharing.started'
    | 'location.sharing.stopped'
    | 'payment.succeeded'
    | 'payment.canceled'
    | 'payment.expired'
    | 'payment.declined'
    | 'payment.authorized'
    | 'connection.created'
    | 'connection.revoked';

  /**
   * Partner identifier. Present on all webhooks for cross-referencing.
   */
  partner_id: string;

  /**
   * Trace ID for debugging and correlation across systems.
   */
  trace_id: string;

  /**
   * Date-based webhook payload version. Determined by the `?version=` query
   * parameter in your webhook subscription URL. If no version parameter is
   * specified, defaults based on subscription creation date.
   */
  webhook_version: string;
}

export namespace ContactCardDeletedWebhookEvent {
  /**
   * A change on your account, the same change shown on your Activity page. Every
   * event carries `summary`, `occurred_at`, `actor` and `origin`. The object fields
   * (`api_token`, `webhook_subscription`, `environment`, `contact_card`,
   * `phone_number`, `team_member`) identify what changed; on update events `change`
   * describes the transition. Created and deleted events carry only the object that
   * was created or deleted. Fields are absent when they don't apply; `null` appears
   * only inside `change`.
   */
  export interface Data {
    /**
     * Who made the change. `team_member` carries the member's id, name and email;
     * other types carry no identity. `system` is a change made by Linq, matching
     * "System" on your Activity page. `unknown` means the actor could not be
     * identified.
     */
    actor: Data.Actor;

    /**
     * When the change happened.
     */
    occurred_at: string;

    /**
     * Where the change was made.
     */
    origin: 'dashboard' | 'api' | 'linq';

    /**
     * Human-readable label, identical to the Activity page. For display only; the
     * wording may change without a new webhook version.
     */
    summary: string;

    /**
     * The API token that changed.
     */
    api_token?: Data.APIToken;

    /**
     * The transition an update event describes: `from` is the value before and `to`
     * the value after. Present only on update events (`*.updated`, `*.renamed`,
     * `*_changed`, `api_token.expiry_scheduled`, `environment.line_moved`,
     * `webhook_subscription.routing_headers_*`); created, deleted, enabled, disabled,
     * expired and activated events never carry it. `null` means none: `to: null` means
     * cleared and `from: null` means first set. The value type depends on the event
     * and is given in each event's description. `contact_card.updated` uses
     * `first_name`, `last_name` and `image_url` instead of `from` and `to`, each
     * present only when that field changed.
     */
    change?: Data.Change;

    /**
     * The contact card that changed.
     */
    contact_card?: Data.ContactCard;

    /**
     * An environment, identified by name. Production is
     * `{"name": "Production", "type": "environment"}`; a named environment you created
     * (e.g. "Staging") looks the same shape, just with its own name.
     */
    environment?: Data.Environment;

    /**
     * Lines moved to Production when an environment was deleted.
     */
    lines_moved_to_production?: number;

    /**
     * How the team member signed in. `code` is a one-time code sent by email or text.
     * Only on `team_member.signed_in`.
     */
    method?: 'code' | 'sso' | 'google' | 'apple' | 'linkedin';

    /**
     * The line the change is about, in E.164 format.
     */
    phone_number?: string;

    /**
     * The team member the event is about.
     */
    team_member?: Data.TeamMember;

    /**
     * API tokens revoked when an environment was deleted.
     */
    tokens_revoked?: number;

    /**
     * The webhook subscription that changed.
     */
    webhook_subscription?: Data.WebhookSubscription;
  }

  export namespace Data {
    /**
     * Who made the change. `team_member` carries the member's id, name and email;
     * other types carry no identity. `system` is a change made by Linq, matching
     * "System" on your Activity page. `unknown` means the actor could not be
     * identified.
     */
    export interface Actor {
      type: 'team_member' | 'api' | 'system' | 'unknown';

      /**
       * Team member's user ID. Only for `team_member`.
       */
      id?: string;

      /**
       * Team member's email. Only for `team_member`.
       */
      email?: string;

      /**
       * Team member's name. Only for `team_member`.
       */
      name?: string;
    }

    /**
     * The API token that changed.
     */
    export interface APIToken {
      id: string;

      /**
       * When the token expires; null if it never does.
       */
      expires_at: string | null;

      /**
       * The token's visible prefix.
       */
      token_prefix: string;

      /**
       * Absent when the token has no name.
       */
      name?: string;
    }

    /**
     * The transition an update event describes: `from` is the value before and `to`
     * the value after. Present only on update events (`*.updated`, `*.renamed`,
     * `*_changed`, `api_token.expiry_scheduled`, `environment.line_moved`,
     * `webhook_subscription.routing_headers_*`); created, deleted, enabled, disabled,
     * expired and activated events never carry it. `null` means none: `to: null` means
     * cleared and `from: null` means first set. The value type depends on the event
     * and is given in each event's description. `contact_card.updated` uses
     * `first_name`, `last_name` and `image_url` instead of `from` and `to`, each
     * present only when that field changed.
     */
    export interface Change {
      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      first_name?: Change.FirstName;

      /**
       * The value before the change; null when there was none.
       */
      from?: unknown;

      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      image_url?: Change.ImageURL;

      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      last_name?: Change.LastName;

      /**
       * The value after the change; null when it was cleared.
       */
      to?: unknown;
    }

    export namespace Change {
      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      export interface FirstName {
        /**
         * The value before the change; null when the card had none.
         */
        from: string | null;

        /**
         * The value after the change; null when it was removed.
         */
        to: string | null;
      }

      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      export interface ImageURL {
        /**
         * The value before the change; null when the card had none.
         */
        from: string | null;

        /**
         * The value after the change; null when it was removed.
         */
        to: string | null;
      }

      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      export interface LastName {
        /**
         * The value before the change; null when the card had none.
         */
        from: string | null;

        /**
         * The value after the change; null when it was removed.
         */
        to: string | null;
      }
    }

    /**
     * The contact card that changed.
     */
    export interface ContactCard {
      id: string;

      first_name: string;

      /**
       * Null when the card has no photo.
       */
      image_url: string | null;

      /**
       * Null when the card has no last name.
       */
      last_name: string | null;
    }

    /**
     * An environment, identified by name. Production is
     * `{"name": "Production", "type": "environment"}`; a named environment you created
     * (e.g. "Staging") looks the same shape, just with its own name.
     */
    export interface Environment {
      name: string;

      type: 'environment';
    }

    /**
     * The team member the event is about.
     */
    export interface TeamMember {
      /**
       * The team member's user ID.
       */
      id: string;

      /**
       * Absent when the member has no name.
       */
      name?: string;

      /**
       * Role the member joined with. Only on `team_member.added`.
       */
      role?: 'admin' | 'manager' | 'member';
    }

    /**
     * The webhook subscription that changed.
     */
    export interface WebhookSubscription {
      id: string;

      /**
       * Event types it listens for. Only on `webhook_subscription.created`.
       */
      events?: Array<string>;

      /**
       * Sent without credentials, query string or fragment.
       */
      target_url?: string;
    }
  }
}

/**
 * Webhook payload for account events. One event type per kind of account change.
 * `event_id` is the same on every retry and on every subscription the event is
 * delivered to; use it to deduplicate. `created_at` is when the webhook was
 * created and `data.occurred_at` when the change happened. Events are not
 * guaranteed to arrive in order. Delivery is best-effort: if a delivery still
 * fails after retries, the change remains on your Activity page. Changes to
 * webhook subscriptions are account events too, so a subscription to
 * `webhook_subscription.*` events receives an event about the subscription that
 * was just created or edited.
 */
export interface APITokenCreatedWebhookEvent {
  /**
   * API version for the webhook payload format
   */
  api_version: string;

  /**
   * When the event was created
   */
  created_at: string;

  /**
   * A change on your account, the same change shown on your Activity page. Every
   * event carries `summary`, `occurred_at`, `actor` and `origin`. The object fields
   * (`api_token`, `webhook_subscription`, `environment`, `contact_card`,
   * `phone_number`, `team_member`) identify what changed; on update events `change`
   * describes the transition. Created and deleted events carry only the object that
   * was created or deleted. Fields are absent when they don't apply; `null` appears
   * only inside `change`.
   */
  data: APITokenCreatedWebhookEvent.Data;

  /**
   * Unique identifier for this event (for deduplication)
   */
  event_id: string;

  event_type:
    | 'zero_day_retention.updated'
    | 'phone_number.forwarding_updated'
    | 'environment.line_moved'
    | 'contact_card.created'
    | 'contact_card.updated'
    | 'contact_card.deleted'
    | 'api_token.created'
    | 'api_token.renamed'
    | 'api_token.expiry_scheduled'
    | 'api_token.expired'
    | 'api_token.activated'
    | 'api_token.deleted'
    | 'environment.created'
    | 'environment.renamed'
    | 'environment.deleted'
    | 'webhook_subscription.created'
    | 'webhook_subscription.deleted'
    | 'webhook_subscription.target_url_changed'
    | 'webhook_subscription.enabled'
    | 'webhook_subscription.disabled'
    | 'webhook_subscription.events.updated'
    | 'webhook_subscription.phone_numbers.updated'
    | 'webhook_subscription.routing_headers_set'
    | 'webhook_subscription.routing_headers_cleared'
    | 'team_member.added'
    | 'team_member.signed_in'
    | 'team_member.signed_out'
    | 'message.sent'
    | 'message.received'
    | 'message.read'
    | 'message.delivered'
    | 'message.failed'
    | 'message.edited'
    | 'reaction.added'
    | 'reaction.removed'
    | 'poll.received'
    | 'poll.failed'
    | 'poll.sent'
    | 'poll.delivered'
    | 'poll.read'
    | 'poll.updated'
    | 'poll.vote.added'
    | 'poll.vote.removed'
    | 'poll.reaction.added'
    | 'participant.added'
    | 'participant.removed'
    | 'chat.created'
    | 'chat.group_name_updated'
    | 'chat.group_icon_updated'
    | 'chat.group_name_update_failed'
    | 'chat.group_icon_update_failed'
    | 'chat.background_updated'
    | 'chat.background_update_failed'
    | 'chat.typing_indicator.started'
    | 'chat.typing_indicator.stopped'
    | 'phone_number.status_updated'
    | 'phone_number.assigned'
    | 'phone_number.released'
    | 'phone_number.line_type_updated'
    | 'contact_card.received'
    | 'location.sharing.started'
    | 'location.sharing.stopped'
    | 'payment.succeeded'
    | 'payment.canceled'
    | 'payment.expired'
    | 'payment.declined'
    | 'payment.authorized'
    | 'connection.created'
    | 'connection.revoked';

  /**
   * Partner identifier. Present on all webhooks for cross-referencing.
   */
  partner_id: string;

  /**
   * Trace ID for debugging and correlation across systems.
   */
  trace_id: string;

  /**
   * Date-based webhook payload version. Determined by the `?version=` query
   * parameter in your webhook subscription URL. If no version parameter is
   * specified, defaults based on subscription creation date.
   */
  webhook_version: string;
}

export namespace APITokenCreatedWebhookEvent {
  /**
   * A change on your account, the same change shown on your Activity page. Every
   * event carries `summary`, `occurred_at`, `actor` and `origin`. The object fields
   * (`api_token`, `webhook_subscription`, `environment`, `contact_card`,
   * `phone_number`, `team_member`) identify what changed; on update events `change`
   * describes the transition. Created and deleted events carry only the object that
   * was created or deleted. Fields are absent when they don't apply; `null` appears
   * only inside `change`.
   */
  export interface Data {
    /**
     * Who made the change. `team_member` carries the member's id, name and email;
     * other types carry no identity. `system` is a change made by Linq, matching
     * "System" on your Activity page. `unknown` means the actor could not be
     * identified.
     */
    actor: Data.Actor;

    /**
     * When the change happened.
     */
    occurred_at: string;

    /**
     * Where the change was made.
     */
    origin: 'dashboard' | 'api' | 'linq';

    /**
     * Human-readable label, identical to the Activity page. For display only; the
     * wording may change without a new webhook version.
     */
    summary: string;

    /**
     * The API token that changed.
     */
    api_token?: Data.APIToken;

    /**
     * The transition an update event describes: `from` is the value before and `to`
     * the value after. Present only on update events (`*.updated`, `*.renamed`,
     * `*_changed`, `api_token.expiry_scheduled`, `environment.line_moved`,
     * `webhook_subscription.routing_headers_*`); created, deleted, enabled, disabled,
     * expired and activated events never carry it. `null` means none: `to: null` means
     * cleared and `from: null` means first set. The value type depends on the event
     * and is given in each event's description. `contact_card.updated` uses
     * `first_name`, `last_name` and `image_url` instead of `from` and `to`, each
     * present only when that field changed.
     */
    change?: Data.Change;

    /**
     * The contact card that changed.
     */
    contact_card?: Data.ContactCard;

    /**
     * An environment, identified by name. Production is
     * `{"name": "Production", "type": "environment"}`; a named environment you created
     * (e.g. "Staging") looks the same shape, just with its own name.
     */
    environment?: Data.Environment;

    /**
     * Lines moved to Production when an environment was deleted.
     */
    lines_moved_to_production?: number;

    /**
     * How the team member signed in. `code` is a one-time code sent by email or text.
     * Only on `team_member.signed_in`.
     */
    method?: 'code' | 'sso' | 'google' | 'apple' | 'linkedin';

    /**
     * The line the change is about, in E.164 format.
     */
    phone_number?: string;

    /**
     * The team member the event is about.
     */
    team_member?: Data.TeamMember;

    /**
     * API tokens revoked when an environment was deleted.
     */
    tokens_revoked?: number;

    /**
     * The webhook subscription that changed.
     */
    webhook_subscription?: Data.WebhookSubscription;
  }

  export namespace Data {
    /**
     * Who made the change. `team_member` carries the member's id, name and email;
     * other types carry no identity. `system` is a change made by Linq, matching
     * "System" on your Activity page. `unknown` means the actor could not be
     * identified.
     */
    export interface Actor {
      type: 'team_member' | 'api' | 'system' | 'unknown';

      /**
       * Team member's user ID. Only for `team_member`.
       */
      id?: string;

      /**
       * Team member's email. Only for `team_member`.
       */
      email?: string;

      /**
       * Team member's name. Only for `team_member`.
       */
      name?: string;
    }

    /**
     * The API token that changed.
     */
    export interface APIToken {
      id: string;

      /**
       * When the token expires; null if it never does.
       */
      expires_at: string | null;

      /**
       * The token's visible prefix.
       */
      token_prefix: string;

      /**
       * Absent when the token has no name.
       */
      name?: string;
    }

    /**
     * The transition an update event describes: `from` is the value before and `to`
     * the value after. Present only on update events (`*.updated`, `*.renamed`,
     * `*_changed`, `api_token.expiry_scheduled`, `environment.line_moved`,
     * `webhook_subscription.routing_headers_*`); created, deleted, enabled, disabled,
     * expired and activated events never carry it. `null` means none: `to: null` means
     * cleared and `from: null` means first set. The value type depends on the event
     * and is given in each event's description. `contact_card.updated` uses
     * `first_name`, `last_name` and `image_url` instead of `from` and `to`, each
     * present only when that field changed.
     */
    export interface Change {
      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      first_name?: Change.FirstName;

      /**
       * The value before the change; null when there was none.
       */
      from?: unknown;

      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      image_url?: Change.ImageURL;

      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      last_name?: Change.LastName;

      /**
       * The value after the change; null when it was cleared.
       */
      to?: unknown;
    }

    export namespace Change {
      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      export interface FirstName {
        /**
         * The value before the change; null when the card had none.
         */
        from: string | null;

        /**
         * The value after the change; null when it was removed.
         */
        to: string | null;
      }

      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      export interface ImageURL {
        /**
         * The value before the change; null when the card had none.
         */
        from: string | null;

        /**
         * The value after the change; null when it was removed.
         */
        to: string | null;
      }

      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      export interface LastName {
        /**
         * The value before the change; null when the card had none.
         */
        from: string | null;

        /**
         * The value after the change; null when it was removed.
         */
        to: string | null;
      }
    }

    /**
     * The contact card that changed.
     */
    export interface ContactCard {
      id: string;

      first_name: string;

      /**
       * Null when the card has no photo.
       */
      image_url: string | null;

      /**
       * Null when the card has no last name.
       */
      last_name: string | null;
    }

    /**
     * An environment, identified by name. Production is
     * `{"name": "Production", "type": "environment"}`; a named environment you created
     * (e.g. "Staging") looks the same shape, just with its own name.
     */
    export interface Environment {
      name: string;

      type: 'environment';
    }

    /**
     * The team member the event is about.
     */
    export interface TeamMember {
      /**
       * The team member's user ID.
       */
      id: string;

      /**
       * Absent when the member has no name.
       */
      name?: string;

      /**
       * Role the member joined with. Only on `team_member.added`.
       */
      role?: 'admin' | 'manager' | 'member';
    }

    /**
     * The webhook subscription that changed.
     */
    export interface WebhookSubscription {
      id: string;

      /**
       * Event types it listens for. Only on `webhook_subscription.created`.
       */
      events?: Array<string>;

      /**
       * Sent without credentials, query string or fragment.
       */
      target_url?: string;
    }
  }
}

/**
 * Webhook payload for account events. One event type per kind of account change.
 * `event_id` is the same on every retry and on every subscription the event is
 * delivered to; use it to deduplicate. `created_at` is when the webhook was
 * created and `data.occurred_at` when the change happened. Events are not
 * guaranteed to arrive in order. Delivery is best-effort: if a delivery still
 * fails after retries, the change remains on your Activity page. Changes to
 * webhook subscriptions are account events too, so a subscription to
 * `webhook_subscription.*` events receives an event about the subscription that
 * was just created or edited.
 */
export interface APITokenRenamedWebhookEvent {
  /**
   * API version for the webhook payload format
   */
  api_version: string;

  /**
   * When the event was created
   */
  created_at: string;

  /**
   * A change on your account, the same change shown on your Activity page. Every
   * event carries `summary`, `occurred_at`, `actor` and `origin`. The object fields
   * (`api_token`, `webhook_subscription`, `environment`, `contact_card`,
   * `phone_number`, `team_member`) identify what changed; on update events `change`
   * describes the transition. Created and deleted events carry only the object that
   * was created or deleted. Fields are absent when they don't apply; `null` appears
   * only inside `change`.
   */
  data: APITokenRenamedWebhookEvent.Data;

  /**
   * Unique identifier for this event (for deduplication)
   */
  event_id: string;

  event_type:
    | 'zero_day_retention.updated'
    | 'phone_number.forwarding_updated'
    | 'environment.line_moved'
    | 'contact_card.created'
    | 'contact_card.updated'
    | 'contact_card.deleted'
    | 'api_token.created'
    | 'api_token.renamed'
    | 'api_token.expiry_scheduled'
    | 'api_token.expired'
    | 'api_token.activated'
    | 'api_token.deleted'
    | 'environment.created'
    | 'environment.renamed'
    | 'environment.deleted'
    | 'webhook_subscription.created'
    | 'webhook_subscription.deleted'
    | 'webhook_subscription.target_url_changed'
    | 'webhook_subscription.enabled'
    | 'webhook_subscription.disabled'
    | 'webhook_subscription.events.updated'
    | 'webhook_subscription.phone_numbers.updated'
    | 'webhook_subscription.routing_headers_set'
    | 'webhook_subscription.routing_headers_cleared'
    | 'team_member.added'
    | 'team_member.signed_in'
    | 'team_member.signed_out'
    | 'message.sent'
    | 'message.received'
    | 'message.read'
    | 'message.delivered'
    | 'message.failed'
    | 'message.edited'
    | 'reaction.added'
    | 'reaction.removed'
    | 'poll.received'
    | 'poll.failed'
    | 'poll.sent'
    | 'poll.delivered'
    | 'poll.read'
    | 'poll.updated'
    | 'poll.vote.added'
    | 'poll.vote.removed'
    | 'poll.reaction.added'
    | 'participant.added'
    | 'participant.removed'
    | 'chat.created'
    | 'chat.group_name_updated'
    | 'chat.group_icon_updated'
    | 'chat.group_name_update_failed'
    | 'chat.group_icon_update_failed'
    | 'chat.background_updated'
    | 'chat.background_update_failed'
    | 'chat.typing_indicator.started'
    | 'chat.typing_indicator.stopped'
    | 'phone_number.status_updated'
    | 'phone_number.assigned'
    | 'phone_number.released'
    | 'phone_number.line_type_updated'
    | 'contact_card.received'
    | 'location.sharing.started'
    | 'location.sharing.stopped'
    | 'payment.succeeded'
    | 'payment.canceled'
    | 'payment.expired'
    | 'payment.declined'
    | 'payment.authorized'
    | 'connection.created'
    | 'connection.revoked';

  /**
   * Partner identifier. Present on all webhooks for cross-referencing.
   */
  partner_id: string;

  /**
   * Trace ID for debugging and correlation across systems.
   */
  trace_id: string;

  /**
   * Date-based webhook payload version. Determined by the `?version=` query
   * parameter in your webhook subscription URL. If no version parameter is
   * specified, defaults based on subscription creation date.
   */
  webhook_version: string;
}

export namespace APITokenRenamedWebhookEvent {
  /**
   * A change on your account, the same change shown on your Activity page. Every
   * event carries `summary`, `occurred_at`, `actor` and `origin`. The object fields
   * (`api_token`, `webhook_subscription`, `environment`, `contact_card`,
   * `phone_number`, `team_member`) identify what changed; on update events `change`
   * describes the transition. Created and deleted events carry only the object that
   * was created or deleted. Fields are absent when they don't apply; `null` appears
   * only inside `change`.
   */
  export interface Data {
    /**
     * Who made the change. `team_member` carries the member's id, name and email;
     * other types carry no identity. `system` is a change made by Linq, matching
     * "System" on your Activity page. `unknown` means the actor could not be
     * identified.
     */
    actor: Data.Actor;

    /**
     * When the change happened.
     */
    occurred_at: string;

    /**
     * Where the change was made.
     */
    origin: 'dashboard' | 'api' | 'linq';

    /**
     * Human-readable label, identical to the Activity page. For display only; the
     * wording may change without a new webhook version.
     */
    summary: string;

    /**
     * The API token that changed.
     */
    api_token?: Data.APIToken;

    /**
     * The transition an update event describes: `from` is the value before and `to`
     * the value after. Present only on update events (`*.updated`, `*.renamed`,
     * `*_changed`, `api_token.expiry_scheduled`, `environment.line_moved`,
     * `webhook_subscription.routing_headers_*`); created, deleted, enabled, disabled,
     * expired and activated events never carry it. `null` means none: `to: null` means
     * cleared and `from: null` means first set. The value type depends on the event
     * and is given in each event's description. `contact_card.updated` uses
     * `first_name`, `last_name` and `image_url` instead of `from` and `to`, each
     * present only when that field changed.
     */
    change?: Data.Change;

    /**
     * The contact card that changed.
     */
    contact_card?: Data.ContactCard;

    /**
     * An environment, identified by name. Production is
     * `{"name": "Production", "type": "environment"}`; a named environment you created
     * (e.g. "Staging") looks the same shape, just with its own name.
     */
    environment?: Data.Environment;

    /**
     * Lines moved to Production when an environment was deleted.
     */
    lines_moved_to_production?: number;

    /**
     * How the team member signed in. `code` is a one-time code sent by email or text.
     * Only on `team_member.signed_in`.
     */
    method?: 'code' | 'sso' | 'google' | 'apple' | 'linkedin';

    /**
     * The line the change is about, in E.164 format.
     */
    phone_number?: string;

    /**
     * The team member the event is about.
     */
    team_member?: Data.TeamMember;

    /**
     * API tokens revoked when an environment was deleted.
     */
    tokens_revoked?: number;

    /**
     * The webhook subscription that changed.
     */
    webhook_subscription?: Data.WebhookSubscription;
  }

  export namespace Data {
    /**
     * Who made the change. `team_member` carries the member's id, name and email;
     * other types carry no identity. `system` is a change made by Linq, matching
     * "System" on your Activity page. `unknown` means the actor could not be
     * identified.
     */
    export interface Actor {
      type: 'team_member' | 'api' | 'system' | 'unknown';

      /**
       * Team member's user ID. Only for `team_member`.
       */
      id?: string;

      /**
       * Team member's email. Only for `team_member`.
       */
      email?: string;

      /**
       * Team member's name. Only for `team_member`.
       */
      name?: string;
    }

    /**
     * The API token that changed.
     */
    export interface APIToken {
      id: string;

      /**
       * When the token expires; null if it never does.
       */
      expires_at: string | null;

      /**
       * The token's visible prefix.
       */
      token_prefix: string;

      /**
       * Absent when the token has no name.
       */
      name?: string;
    }

    /**
     * The transition an update event describes: `from` is the value before and `to`
     * the value after. Present only on update events (`*.updated`, `*.renamed`,
     * `*_changed`, `api_token.expiry_scheduled`, `environment.line_moved`,
     * `webhook_subscription.routing_headers_*`); created, deleted, enabled, disabled,
     * expired and activated events never carry it. `null` means none: `to: null` means
     * cleared and `from: null` means first set. The value type depends on the event
     * and is given in each event's description. `contact_card.updated` uses
     * `first_name`, `last_name` and `image_url` instead of `from` and `to`, each
     * present only when that field changed.
     */
    export interface Change {
      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      first_name?: Change.FirstName;

      /**
       * The value before the change; null when there was none.
       */
      from?: unknown;

      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      image_url?: Change.ImageURL;

      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      last_name?: Change.LastName;

      /**
       * The value after the change; null when it was cleared.
       */
      to?: unknown;
    }

    export namespace Change {
      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      export interface FirstName {
        /**
         * The value before the change; null when the card had none.
         */
        from: string | null;

        /**
         * The value after the change; null when it was removed.
         */
        to: string | null;
      }

      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      export interface ImageURL {
        /**
         * The value before the change; null when the card had none.
         */
        from: string | null;

        /**
         * The value after the change; null when it was removed.
         */
        to: string | null;
      }

      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      export interface LastName {
        /**
         * The value before the change; null when the card had none.
         */
        from: string | null;

        /**
         * The value after the change; null when it was removed.
         */
        to: string | null;
      }
    }

    /**
     * The contact card that changed.
     */
    export interface ContactCard {
      id: string;

      first_name: string;

      /**
       * Null when the card has no photo.
       */
      image_url: string | null;

      /**
       * Null when the card has no last name.
       */
      last_name: string | null;
    }

    /**
     * An environment, identified by name. Production is
     * `{"name": "Production", "type": "environment"}`; a named environment you created
     * (e.g. "Staging") looks the same shape, just with its own name.
     */
    export interface Environment {
      name: string;

      type: 'environment';
    }

    /**
     * The team member the event is about.
     */
    export interface TeamMember {
      /**
       * The team member's user ID.
       */
      id: string;

      /**
       * Absent when the member has no name.
       */
      name?: string;

      /**
       * Role the member joined with. Only on `team_member.added`.
       */
      role?: 'admin' | 'manager' | 'member';
    }

    /**
     * The webhook subscription that changed.
     */
    export interface WebhookSubscription {
      id: string;

      /**
       * Event types it listens for. Only on `webhook_subscription.created`.
       */
      events?: Array<string>;

      /**
       * Sent without credentials, query string or fragment.
       */
      target_url?: string;
    }
  }
}

/**
 * Webhook payload for account events. One event type per kind of account change.
 * `event_id` is the same on every retry and on every subscription the event is
 * delivered to; use it to deduplicate. `created_at` is when the webhook was
 * created and `data.occurred_at` when the change happened. Events are not
 * guaranteed to arrive in order. Delivery is best-effort: if a delivery still
 * fails after retries, the change remains on your Activity page. Changes to
 * webhook subscriptions are account events too, so a subscription to
 * `webhook_subscription.*` events receives an event about the subscription that
 * was just created or edited.
 */
export interface APITokenExpiryScheduledWebhookEvent {
  /**
   * API version for the webhook payload format
   */
  api_version: string;

  /**
   * When the event was created
   */
  created_at: string;

  /**
   * A change on your account, the same change shown on your Activity page. Every
   * event carries `summary`, `occurred_at`, `actor` and `origin`. The object fields
   * (`api_token`, `webhook_subscription`, `environment`, `contact_card`,
   * `phone_number`, `team_member`) identify what changed; on update events `change`
   * describes the transition. Created and deleted events carry only the object that
   * was created or deleted. Fields are absent when they don't apply; `null` appears
   * only inside `change`.
   */
  data: APITokenExpiryScheduledWebhookEvent.Data;

  /**
   * Unique identifier for this event (for deduplication)
   */
  event_id: string;

  event_type:
    | 'zero_day_retention.updated'
    | 'phone_number.forwarding_updated'
    | 'environment.line_moved'
    | 'contact_card.created'
    | 'contact_card.updated'
    | 'contact_card.deleted'
    | 'api_token.created'
    | 'api_token.renamed'
    | 'api_token.expiry_scheduled'
    | 'api_token.expired'
    | 'api_token.activated'
    | 'api_token.deleted'
    | 'environment.created'
    | 'environment.renamed'
    | 'environment.deleted'
    | 'webhook_subscription.created'
    | 'webhook_subscription.deleted'
    | 'webhook_subscription.target_url_changed'
    | 'webhook_subscription.enabled'
    | 'webhook_subscription.disabled'
    | 'webhook_subscription.events.updated'
    | 'webhook_subscription.phone_numbers.updated'
    | 'webhook_subscription.routing_headers_set'
    | 'webhook_subscription.routing_headers_cleared'
    | 'team_member.added'
    | 'team_member.signed_in'
    | 'team_member.signed_out'
    | 'message.sent'
    | 'message.received'
    | 'message.read'
    | 'message.delivered'
    | 'message.failed'
    | 'message.edited'
    | 'reaction.added'
    | 'reaction.removed'
    | 'poll.received'
    | 'poll.failed'
    | 'poll.sent'
    | 'poll.delivered'
    | 'poll.read'
    | 'poll.updated'
    | 'poll.vote.added'
    | 'poll.vote.removed'
    | 'poll.reaction.added'
    | 'participant.added'
    | 'participant.removed'
    | 'chat.created'
    | 'chat.group_name_updated'
    | 'chat.group_icon_updated'
    | 'chat.group_name_update_failed'
    | 'chat.group_icon_update_failed'
    | 'chat.background_updated'
    | 'chat.background_update_failed'
    | 'chat.typing_indicator.started'
    | 'chat.typing_indicator.stopped'
    | 'phone_number.status_updated'
    | 'phone_number.assigned'
    | 'phone_number.released'
    | 'phone_number.line_type_updated'
    | 'contact_card.received'
    | 'location.sharing.started'
    | 'location.sharing.stopped'
    | 'payment.succeeded'
    | 'payment.canceled'
    | 'payment.expired'
    | 'payment.declined'
    | 'payment.authorized'
    | 'connection.created'
    | 'connection.revoked';

  /**
   * Partner identifier. Present on all webhooks for cross-referencing.
   */
  partner_id: string;

  /**
   * Trace ID for debugging and correlation across systems.
   */
  trace_id: string;

  /**
   * Date-based webhook payload version. Determined by the `?version=` query
   * parameter in your webhook subscription URL. If no version parameter is
   * specified, defaults based on subscription creation date.
   */
  webhook_version: string;
}

export namespace APITokenExpiryScheduledWebhookEvent {
  /**
   * A change on your account, the same change shown on your Activity page. Every
   * event carries `summary`, `occurred_at`, `actor` and `origin`. The object fields
   * (`api_token`, `webhook_subscription`, `environment`, `contact_card`,
   * `phone_number`, `team_member`) identify what changed; on update events `change`
   * describes the transition. Created and deleted events carry only the object that
   * was created or deleted. Fields are absent when they don't apply; `null` appears
   * only inside `change`.
   */
  export interface Data {
    /**
     * Who made the change. `team_member` carries the member's id, name and email;
     * other types carry no identity. `system` is a change made by Linq, matching
     * "System" on your Activity page. `unknown` means the actor could not be
     * identified.
     */
    actor: Data.Actor;

    /**
     * When the change happened.
     */
    occurred_at: string;

    /**
     * Where the change was made.
     */
    origin: 'dashboard' | 'api' | 'linq';

    /**
     * Human-readable label, identical to the Activity page. For display only; the
     * wording may change without a new webhook version.
     */
    summary: string;

    /**
     * The API token that changed.
     */
    api_token?: Data.APIToken;

    /**
     * The transition an update event describes: `from` is the value before and `to`
     * the value after. Present only on update events (`*.updated`, `*.renamed`,
     * `*_changed`, `api_token.expiry_scheduled`, `environment.line_moved`,
     * `webhook_subscription.routing_headers_*`); created, deleted, enabled, disabled,
     * expired and activated events never carry it. `null` means none: `to: null` means
     * cleared and `from: null` means first set. The value type depends on the event
     * and is given in each event's description. `contact_card.updated` uses
     * `first_name`, `last_name` and `image_url` instead of `from` and `to`, each
     * present only when that field changed.
     */
    change?: Data.Change;

    /**
     * The contact card that changed.
     */
    contact_card?: Data.ContactCard;

    /**
     * An environment, identified by name. Production is
     * `{"name": "Production", "type": "environment"}`; a named environment you created
     * (e.g. "Staging") looks the same shape, just with its own name.
     */
    environment?: Data.Environment;

    /**
     * Lines moved to Production when an environment was deleted.
     */
    lines_moved_to_production?: number;

    /**
     * How the team member signed in. `code` is a one-time code sent by email or text.
     * Only on `team_member.signed_in`.
     */
    method?: 'code' | 'sso' | 'google' | 'apple' | 'linkedin';

    /**
     * The line the change is about, in E.164 format.
     */
    phone_number?: string;

    /**
     * The team member the event is about.
     */
    team_member?: Data.TeamMember;

    /**
     * API tokens revoked when an environment was deleted.
     */
    tokens_revoked?: number;

    /**
     * The webhook subscription that changed.
     */
    webhook_subscription?: Data.WebhookSubscription;
  }

  export namespace Data {
    /**
     * Who made the change. `team_member` carries the member's id, name and email;
     * other types carry no identity. `system` is a change made by Linq, matching
     * "System" on your Activity page. `unknown` means the actor could not be
     * identified.
     */
    export interface Actor {
      type: 'team_member' | 'api' | 'system' | 'unknown';

      /**
       * Team member's user ID. Only for `team_member`.
       */
      id?: string;

      /**
       * Team member's email. Only for `team_member`.
       */
      email?: string;

      /**
       * Team member's name. Only for `team_member`.
       */
      name?: string;
    }

    /**
     * The API token that changed.
     */
    export interface APIToken {
      id: string;

      /**
       * When the token expires; null if it never does.
       */
      expires_at: string | null;

      /**
       * The token's visible prefix.
       */
      token_prefix: string;

      /**
       * Absent when the token has no name.
       */
      name?: string;
    }

    /**
     * The transition an update event describes: `from` is the value before and `to`
     * the value after. Present only on update events (`*.updated`, `*.renamed`,
     * `*_changed`, `api_token.expiry_scheduled`, `environment.line_moved`,
     * `webhook_subscription.routing_headers_*`); created, deleted, enabled, disabled,
     * expired and activated events never carry it. `null` means none: `to: null` means
     * cleared and `from: null` means first set. The value type depends on the event
     * and is given in each event's description. `contact_card.updated` uses
     * `first_name`, `last_name` and `image_url` instead of `from` and `to`, each
     * present only when that field changed.
     */
    export interface Change {
      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      first_name?: Change.FirstName;

      /**
       * The value before the change; null when there was none.
       */
      from?: unknown;

      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      image_url?: Change.ImageURL;

      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      last_name?: Change.LastName;

      /**
       * The value after the change; null when it was cleared.
       */
      to?: unknown;
    }

    export namespace Change {
      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      export interface FirstName {
        /**
         * The value before the change; null when the card had none.
         */
        from: string | null;

        /**
         * The value after the change; null when it was removed.
         */
        to: string | null;
      }

      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      export interface ImageURL {
        /**
         * The value before the change; null when the card had none.
         */
        from: string | null;

        /**
         * The value after the change; null when it was removed.
         */
        to: string | null;
      }

      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      export interface LastName {
        /**
         * The value before the change; null when the card had none.
         */
        from: string | null;

        /**
         * The value after the change; null when it was removed.
         */
        to: string | null;
      }
    }

    /**
     * The contact card that changed.
     */
    export interface ContactCard {
      id: string;

      first_name: string;

      /**
       * Null when the card has no photo.
       */
      image_url: string | null;

      /**
       * Null when the card has no last name.
       */
      last_name: string | null;
    }

    /**
     * An environment, identified by name. Production is
     * `{"name": "Production", "type": "environment"}`; a named environment you created
     * (e.g. "Staging") looks the same shape, just with its own name.
     */
    export interface Environment {
      name: string;

      type: 'environment';
    }

    /**
     * The team member the event is about.
     */
    export interface TeamMember {
      /**
       * The team member's user ID.
       */
      id: string;

      /**
       * Absent when the member has no name.
       */
      name?: string;

      /**
       * Role the member joined with. Only on `team_member.added`.
       */
      role?: 'admin' | 'manager' | 'member';
    }

    /**
     * The webhook subscription that changed.
     */
    export interface WebhookSubscription {
      id: string;

      /**
       * Event types it listens for. Only on `webhook_subscription.created`.
       */
      events?: Array<string>;

      /**
       * Sent without credentials, query string or fragment.
       */
      target_url?: string;
    }
  }
}

/**
 * Webhook payload for account events. One event type per kind of account change.
 * `event_id` is the same on every retry and on every subscription the event is
 * delivered to; use it to deduplicate. `created_at` is when the webhook was
 * created and `data.occurred_at` when the change happened. Events are not
 * guaranteed to arrive in order. Delivery is best-effort: if a delivery still
 * fails after retries, the change remains on your Activity page. Changes to
 * webhook subscriptions are account events too, so a subscription to
 * `webhook_subscription.*` events receives an event about the subscription that
 * was just created or edited.
 */
export interface APITokenExpiredWebhookEvent {
  /**
   * API version for the webhook payload format
   */
  api_version: string;

  /**
   * When the event was created
   */
  created_at: string;

  /**
   * A change on your account, the same change shown on your Activity page. Every
   * event carries `summary`, `occurred_at`, `actor` and `origin`. The object fields
   * (`api_token`, `webhook_subscription`, `environment`, `contact_card`,
   * `phone_number`, `team_member`) identify what changed; on update events `change`
   * describes the transition. Created and deleted events carry only the object that
   * was created or deleted. Fields are absent when they don't apply; `null` appears
   * only inside `change`.
   */
  data: APITokenExpiredWebhookEvent.Data;

  /**
   * Unique identifier for this event (for deduplication)
   */
  event_id: string;

  event_type:
    | 'zero_day_retention.updated'
    | 'phone_number.forwarding_updated'
    | 'environment.line_moved'
    | 'contact_card.created'
    | 'contact_card.updated'
    | 'contact_card.deleted'
    | 'api_token.created'
    | 'api_token.renamed'
    | 'api_token.expiry_scheduled'
    | 'api_token.expired'
    | 'api_token.activated'
    | 'api_token.deleted'
    | 'environment.created'
    | 'environment.renamed'
    | 'environment.deleted'
    | 'webhook_subscription.created'
    | 'webhook_subscription.deleted'
    | 'webhook_subscription.target_url_changed'
    | 'webhook_subscription.enabled'
    | 'webhook_subscription.disabled'
    | 'webhook_subscription.events.updated'
    | 'webhook_subscription.phone_numbers.updated'
    | 'webhook_subscription.routing_headers_set'
    | 'webhook_subscription.routing_headers_cleared'
    | 'team_member.added'
    | 'team_member.signed_in'
    | 'team_member.signed_out'
    | 'message.sent'
    | 'message.received'
    | 'message.read'
    | 'message.delivered'
    | 'message.failed'
    | 'message.edited'
    | 'reaction.added'
    | 'reaction.removed'
    | 'poll.received'
    | 'poll.failed'
    | 'poll.sent'
    | 'poll.delivered'
    | 'poll.read'
    | 'poll.updated'
    | 'poll.vote.added'
    | 'poll.vote.removed'
    | 'poll.reaction.added'
    | 'participant.added'
    | 'participant.removed'
    | 'chat.created'
    | 'chat.group_name_updated'
    | 'chat.group_icon_updated'
    | 'chat.group_name_update_failed'
    | 'chat.group_icon_update_failed'
    | 'chat.background_updated'
    | 'chat.background_update_failed'
    | 'chat.typing_indicator.started'
    | 'chat.typing_indicator.stopped'
    | 'phone_number.status_updated'
    | 'phone_number.assigned'
    | 'phone_number.released'
    | 'phone_number.line_type_updated'
    | 'contact_card.received'
    | 'location.sharing.started'
    | 'location.sharing.stopped'
    | 'payment.succeeded'
    | 'payment.canceled'
    | 'payment.expired'
    | 'payment.declined'
    | 'payment.authorized'
    | 'connection.created'
    | 'connection.revoked';

  /**
   * Partner identifier. Present on all webhooks for cross-referencing.
   */
  partner_id: string;

  /**
   * Trace ID for debugging and correlation across systems.
   */
  trace_id: string;

  /**
   * Date-based webhook payload version. Determined by the `?version=` query
   * parameter in your webhook subscription URL. If no version parameter is
   * specified, defaults based on subscription creation date.
   */
  webhook_version: string;
}

export namespace APITokenExpiredWebhookEvent {
  /**
   * A change on your account, the same change shown on your Activity page. Every
   * event carries `summary`, `occurred_at`, `actor` and `origin`. The object fields
   * (`api_token`, `webhook_subscription`, `environment`, `contact_card`,
   * `phone_number`, `team_member`) identify what changed; on update events `change`
   * describes the transition. Created and deleted events carry only the object that
   * was created or deleted. Fields are absent when they don't apply; `null` appears
   * only inside `change`.
   */
  export interface Data {
    /**
     * Who made the change. `team_member` carries the member's id, name and email;
     * other types carry no identity. `system` is a change made by Linq, matching
     * "System" on your Activity page. `unknown` means the actor could not be
     * identified.
     */
    actor: Data.Actor;

    /**
     * When the change happened.
     */
    occurred_at: string;

    /**
     * Where the change was made.
     */
    origin: 'dashboard' | 'api' | 'linq';

    /**
     * Human-readable label, identical to the Activity page. For display only; the
     * wording may change without a new webhook version.
     */
    summary: string;

    /**
     * The API token that changed.
     */
    api_token?: Data.APIToken;

    /**
     * The transition an update event describes: `from` is the value before and `to`
     * the value after. Present only on update events (`*.updated`, `*.renamed`,
     * `*_changed`, `api_token.expiry_scheduled`, `environment.line_moved`,
     * `webhook_subscription.routing_headers_*`); created, deleted, enabled, disabled,
     * expired and activated events never carry it. `null` means none: `to: null` means
     * cleared and `from: null` means first set. The value type depends on the event
     * and is given in each event's description. `contact_card.updated` uses
     * `first_name`, `last_name` and `image_url` instead of `from` and `to`, each
     * present only when that field changed.
     */
    change?: Data.Change;

    /**
     * The contact card that changed.
     */
    contact_card?: Data.ContactCard;

    /**
     * An environment, identified by name. Production is
     * `{"name": "Production", "type": "environment"}`; a named environment you created
     * (e.g. "Staging") looks the same shape, just with its own name.
     */
    environment?: Data.Environment;

    /**
     * Lines moved to Production when an environment was deleted.
     */
    lines_moved_to_production?: number;

    /**
     * How the team member signed in. `code` is a one-time code sent by email or text.
     * Only on `team_member.signed_in`.
     */
    method?: 'code' | 'sso' | 'google' | 'apple' | 'linkedin';

    /**
     * The line the change is about, in E.164 format.
     */
    phone_number?: string;

    /**
     * The team member the event is about.
     */
    team_member?: Data.TeamMember;

    /**
     * API tokens revoked when an environment was deleted.
     */
    tokens_revoked?: number;

    /**
     * The webhook subscription that changed.
     */
    webhook_subscription?: Data.WebhookSubscription;
  }

  export namespace Data {
    /**
     * Who made the change. `team_member` carries the member's id, name and email;
     * other types carry no identity. `system` is a change made by Linq, matching
     * "System" on your Activity page. `unknown` means the actor could not be
     * identified.
     */
    export interface Actor {
      type: 'team_member' | 'api' | 'system' | 'unknown';

      /**
       * Team member's user ID. Only for `team_member`.
       */
      id?: string;

      /**
       * Team member's email. Only for `team_member`.
       */
      email?: string;

      /**
       * Team member's name. Only for `team_member`.
       */
      name?: string;
    }

    /**
     * The API token that changed.
     */
    export interface APIToken {
      id: string;

      /**
       * When the token expires; null if it never does.
       */
      expires_at: string | null;

      /**
       * The token's visible prefix.
       */
      token_prefix: string;

      /**
       * Absent when the token has no name.
       */
      name?: string;
    }

    /**
     * The transition an update event describes: `from` is the value before and `to`
     * the value after. Present only on update events (`*.updated`, `*.renamed`,
     * `*_changed`, `api_token.expiry_scheduled`, `environment.line_moved`,
     * `webhook_subscription.routing_headers_*`); created, deleted, enabled, disabled,
     * expired and activated events never carry it. `null` means none: `to: null` means
     * cleared and `from: null` means first set. The value type depends on the event
     * and is given in each event's description. `contact_card.updated` uses
     * `first_name`, `last_name` and `image_url` instead of `from` and `to`, each
     * present only when that field changed.
     */
    export interface Change {
      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      first_name?: Change.FirstName;

      /**
       * The value before the change; null when there was none.
       */
      from?: unknown;

      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      image_url?: Change.ImageURL;

      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      last_name?: Change.LastName;

      /**
       * The value after the change; null when it was cleared.
       */
      to?: unknown;
    }

    export namespace Change {
      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      export interface FirstName {
        /**
         * The value before the change; null when the card had none.
         */
        from: string | null;

        /**
         * The value after the change; null when it was removed.
         */
        to: string | null;
      }

      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      export interface ImageURL {
        /**
         * The value before the change; null when the card had none.
         */
        from: string | null;

        /**
         * The value after the change; null when it was removed.
         */
        to: string | null;
      }

      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      export interface LastName {
        /**
         * The value before the change; null when the card had none.
         */
        from: string | null;

        /**
         * The value after the change; null when it was removed.
         */
        to: string | null;
      }
    }

    /**
     * The contact card that changed.
     */
    export interface ContactCard {
      id: string;

      first_name: string;

      /**
       * Null when the card has no photo.
       */
      image_url: string | null;

      /**
       * Null when the card has no last name.
       */
      last_name: string | null;
    }

    /**
     * An environment, identified by name. Production is
     * `{"name": "Production", "type": "environment"}`; a named environment you created
     * (e.g. "Staging") looks the same shape, just with its own name.
     */
    export interface Environment {
      name: string;

      type: 'environment';
    }

    /**
     * The team member the event is about.
     */
    export interface TeamMember {
      /**
       * The team member's user ID.
       */
      id: string;

      /**
       * Absent when the member has no name.
       */
      name?: string;

      /**
       * Role the member joined with. Only on `team_member.added`.
       */
      role?: 'admin' | 'manager' | 'member';
    }

    /**
     * The webhook subscription that changed.
     */
    export interface WebhookSubscription {
      id: string;

      /**
       * Event types it listens for. Only on `webhook_subscription.created`.
       */
      events?: Array<string>;

      /**
       * Sent without credentials, query string or fragment.
       */
      target_url?: string;
    }
  }
}

/**
 * Webhook payload for account events. One event type per kind of account change.
 * `event_id` is the same on every retry and on every subscription the event is
 * delivered to; use it to deduplicate. `created_at` is when the webhook was
 * created and `data.occurred_at` when the change happened. Events are not
 * guaranteed to arrive in order. Delivery is best-effort: if a delivery still
 * fails after retries, the change remains on your Activity page. Changes to
 * webhook subscriptions are account events too, so a subscription to
 * `webhook_subscription.*` events receives an event about the subscription that
 * was just created or edited.
 */
export interface APITokenActivatedWebhookEvent {
  /**
   * API version for the webhook payload format
   */
  api_version: string;

  /**
   * When the event was created
   */
  created_at: string;

  /**
   * A change on your account, the same change shown on your Activity page. Every
   * event carries `summary`, `occurred_at`, `actor` and `origin`. The object fields
   * (`api_token`, `webhook_subscription`, `environment`, `contact_card`,
   * `phone_number`, `team_member`) identify what changed; on update events `change`
   * describes the transition. Created and deleted events carry only the object that
   * was created or deleted. Fields are absent when they don't apply; `null` appears
   * only inside `change`.
   */
  data: APITokenActivatedWebhookEvent.Data;

  /**
   * Unique identifier for this event (for deduplication)
   */
  event_id: string;

  event_type:
    | 'zero_day_retention.updated'
    | 'phone_number.forwarding_updated'
    | 'environment.line_moved'
    | 'contact_card.created'
    | 'contact_card.updated'
    | 'contact_card.deleted'
    | 'api_token.created'
    | 'api_token.renamed'
    | 'api_token.expiry_scheduled'
    | 'api_token.expired'
    | 'api_token.activated'
    | 'api_token.deleted'
    | 'environment.created'
    | 'environment.renamed'
    | 'environment.deleted'
    | 'webhook_subscription.created'
    | 'webhook_subscription.deleted'
    | 'webhook_subscription.target_url_changed'
    | 'webhook_subscription.enabled'
    | 'webhook_subscription.disabled'
    | 'webhook_subscription.events.updated'
    | 'webhook_subscription.phone_numbers.updated'
    | 'webhook_subscription.routing_headers_set'
    | 'webhook_subscription.routing_headers_cleared'
    | 'team_member.added'
    | 'team_member.signed_in'
    | 'team_member.signed_out'
    | 'message.sent'
    | 'message.received'
    | 'message.read'
    | 'message.delivered'
    | 'message.failed'
    | 'message.edited'
    | 'reaction.added'
    | 'reaction.removed'
    | 'poll.received'
    | 'poll.failed'
    | 'poll.sent'
    | 'poll.delivered'
    | 'poll.read'
    | 'poll.updated'
    | 'poll.vote.added'
    | 'poll.vote.removed'
    | 'poll.reaction.added'
    | 'participant.added'
    | 'participant.removed'
    | 'chat.created'
    | 'chat.group_name_updated'
    | 'chat.group_icon_updated'
    | 'chat.group_name_update_failed'
    | 'chat.group_icon_update_failed'
    | 'chat.background_updated'
    | 'chat.background_update_failed'
    | 'chat.typing_indicator.started'
    | 'chat.typing_indicator.stopped'
    | 'phone_number.status_updated'
    | 'phone_number.assigned'
    | 'phone_number.released'
    | 'phone_number.line_type_updated'
    | 'contact_card.received'
    | 'location.sharing.started'
    | 'location.sharing.stopped'
    | 'payment.succeeded'
    | 'payment.canceled'
    | 'payment.expired'
    | 'payment.declined'
    | 'payment.authorized'
    | 'connection.created'
    | 'connection.revoked';

  /**
   * Partner identifier. Present on all webhooks for cross-referencing.
   */
  partner_id: string;

  /**
   * Trace ID for debugging and correlation across systems.
   */
  trace_id: string;

  /**
   * Date-based webhook payload version. Determined by the `?version=` query
   * parameter in your webhook subscription URL. If no version parameter is
   * specified, defaults based on subscription creation date.
   */
  webhook_version: string;
}

export namespace APITokenActivatedWebhookEvent {
  /**
   * A change on your account, the same change shown on your Activity page. Every
   * event carries `summary`, `occurred_at`, `actor` and `origin`. The object fields
   * (`api_token`, `webhook_subscription`, `environment`, `contact_card`,
   * `phone_number`, `team_member`) identify what changed; on update events `change`
   * describes the transition. Created and deleted events carry only the object that
   * was created or deleted. Fields are absent when they don't apply; `null` appears
   * only inside `change`.
   */
  export interface Data {
    /**
     * Who made the change. `team_member` carries the member's id, name and email;
     * other types carry no identity. `system` is a change made by Linq, matching
     * "System" on your Activity page. `unknown` means the actor could not be
     * identified.
     */
    actor: Data.Actor;

    /**
     * When the change happened.
     */
    occurred_at: string;

    /**
     * Where the change was made.
     */
    origin: 'dashboard' | 'api' | 'linq';

    /**
     * Human-readable label, identical to the Activity page. For display only; the
     * wording may change without a new webhook version.
     */
    summary: string;

    /**
     * The API token that changed.
     */
    api_token?: Data.APIToken;

    /**
     * The transition an update event describes: `from` is the value before and `to`
     * the value after. Present only on update events (`*.updated`, `*.renamed`,
     * `*_changed`, `api_token.expiry_scheduled`, `environment.line_moved`,
     * `webhook_subscription.routing_headers_*`); created, deleted, enabled, disabled,
     * expired and activated events never carry it. `null` means none: `to: null` means
     * cleared and `from: null` means first set. The value type depends on the event
     * and is given in each event's description. `contact_card.updated` uses
     * `first_name`, `last_name` and `image_url` instead of `from` and `to`, each
     * present only when that field changed.
     */
    change?: Data.Change;

    /**
     * The contact card that changed.
     */
    contact_card?: Data.ContactCard;

    /**
     * An environment, identified by name. Production is
     * `{"name": "Production", "type": "environment"}`; a named environment you created
     * (e.g. "Staging") looks the same shape, just with its own name.
     */
    environment?: Data.Environment;

    /**
     * Lines moved to Production when an environment was deleted.
     */
    lines_moved_to_production?: number;

    /**
     * How the team member signed in. `code` is a one-time code sent by email or text.
     * Only on `team_member.signed_in`.
     */
    method?: 'code' | 'sso' | 'google' | 'apple' | 'linkedin';

    /**
     * The line the change is about, in E.164 format.
     */
    phone_number?: string;

    /**
     * The team member the event is about.
     */
    team_member?: Data.TeamMember;

    /**
     * API tokens revoked when an environment was deleted.
     */
    tokens_revoked?: number;

    /**
     * The webhook subscription that changed.
     */
    webhook_subscription?: Data.WebhookSubscription;
  }

  export namespace Data {
    /**
     * Who made the change. `team_member` carries the member's id, name and email;
     * other types carry no identity. `system` is a change made by Linq, matching
     * "System" on your Activity page. `unknown` means the actor could not be
     * identified.
     */
    export interface Actor {
      type: 'team_member' | 'api' | 'system' | 'unknown';

      /**
       * Team member's user ID. Only for `team_member`.
       */
      id?: string;

      /**
       * Team member's email. Only for `team_member`.
       */
      email?: string;

      /**
       * Team member's name. Only for `team_member`.
       */
      name?: string;
    }

    /**
     * The API token that changed.
     */
    export interface APIToken {
      id: string;

      /**
       * When the token expires; null if it never does.
       */
      expires_at: string | null;

      /**
       * The token's visible prefix.
       */
      token_prefix: string;

      /**
       * Absent when the token has no name.
       */
      name?: string;
    }

    /**
     * The transition an update event describes: `from` is the value before and `to`
     * the value after. Present only on update events (`*.updated`, `*.renamed`,
     * `*_changed`, `api_token.expiry_scheduled`, `environment.line_moved`,
     * `webhook_subscription.routing_headers_*`); created, deleted, enabled, disabled,
     * expired and activated events never carry it. `null` means none: `to: null` means
     * cleared and `from: null` means first set. The value type depends on the event
     * and is given in each event's description. `contact_card.updated` uses
     * `first_name`, `last_name` and `image_url` instead of `from` and `to`, each
     * present only when that field changed.
     */
    export interface Change {
      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      first_name?: Change.FirstName;

      /**
       * The value before the change; null when there was none.
       */
      from?: unknown;

      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      image_url?: Change.ImageURL;

      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      last_name?: Change.LastName;

      /**
       * The value after the change; null when it was cleared.
       */
      to?: unknown;
    }

    export namespace Change {
      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      export interface FirstName {
        /**
         * The value before the change; null when the card had none.
         */
        from: string | null;

        /**
         * The value after the change; null when it was removed.
         */
        to: string | null;
      }

      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      export interface ImageURL {
        /**
         * The value before the change; null when the card had none.
         */
        from: string | null;

        /**
         * The value after the change; null when it was removed.
         */
        to: string | null;
      }

      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      export interface LastName {
        /**
         * The value before the change; null when the card had none.
         */
        from: string | null;

        /**
         * The value after the change; null when it was removed.
         */
        to: string | null;
      }
    }

    /**
     * The contact card that changed.
     */
    export interface ContactCard {
      id: string;

      first_name: string;

      /**
       * Null when the card has no photo.
       */
      image_url: string | null;

      /**
       * Null when the card has no last name.
       */
      last_name: string | null;
    }

    /**
     * An environment, identified by name. Production is
     * `{"name": "Production", "type": "environment"}`; a named environment you created
     * (e.g. "Staging") looks the same shape, just with its own name.
     */
    export interface Environment {
      name: string;

      type: 'environment';
    }

    /**
     * The team member the event is about.
     */
    export interface TeamMember {
      /**
       * The team member's user ID.
       */
      id: string;

      /**
       * Absent when the member has no name.
       */
      name?: string;

      /**
       * Role the member joined with. Only on `team_member.added`.
       */
      role?: 'admin' | 'manager' | 'member';
    }

    /**
     * The webhook subscription that changed.
     */
    export interface WebhookSubscription {
      id: string;

      /**
       * Event types it listens for. Only on `webhook_subscription.created`.
       */
      events?: Array<string>;

      /**
       * Sent without credentials, query string or fragment.
       */
      target_url?: string;
    }
  }
}

/**
 * Webhook payload for account events. One event type per kind of account change.
 * `event_id` is the same on every retry and on every subscription the event is
 * delivered to; use it to deduplicate. `created_at` is when the webhook was
 * created and `data.occurred_at` when the change happened. Events are not
 * guaranteed to arrive in order. Delivery is best-effort: if a delivery still
 * fails after retries, the change remains on your Activity page. Changes to
 * webhook subscriptions are account events too, so a subscription to
 * `webhook_subscription.*` events receives an event about the subscription that
 * was just created or edited.
 */
export interface APITokenDeletedWebhookEvent {
  /**
   * API version for the webhook payload format
   */
  api_version: string;

  /**
   * When the event was created
   */
  created_at: string;

  /**
   * A change on your account, the same change shown on your Activity page. Every
   * event carries `summary`, `occurred_at`, `actor` and `origin`. The object fields
   * (`api_token`, `webhook_subscription`, `environment`, `contact_card`,
   * `phone_number`, `team_member`) identify what changed; on update events `change`
   * describes the transition. Created and deleted events carry only the object that
   * was created or deleted. Fields are absent when they don't apply; `null` appears
   * only inside `change`.
   */
  data: APITokenDeletedWebhookEvent.Data;

  /**
   * Unique identifier for this event (for deduplication)
   */
  event_id: string;

  event_type:
    | 'zero_day_retention.updated'
    | 'phone_number.forwarding_updated'
    | 'environment.line_moved'
    | 'contact_card.created'
    | 'contact_card.updated'
    | 'contact_card.deleted'
    | 'api_token.created'
    | 'api_token.renamed'
    | 'api_token.expiry_scheduled'
    | 'api_token.expired'
    | 'api_token.activated'
    | 'api_token.deleted'
    | 'environment.created'
    | 'environment.renamed'
    | 'environment.deleted'
    | 'webhook_subscription.created'
    | 'webhook_subscription.deleted'
    | 'webhook_subscription.target_url_changed'
    | 'webhook_subscription.enabled'
    | 'webhook_subscription.disabled'
    | 'webhook_subscription.events.updated'
    | 'webhook_subscription.phone_numbers.updated'
    | 'webhook_subscription.routing_headers_set'
    | 'webhook_subscription.routing_headers_cleared'
    | 'team_member.added'
    | 'team_member.signed_in'
    | 'team_member.signed_out'
    | 'message.sent'
    | 'message.received'
    | 'message.read'
    | 'message.delivered'
    | 'message.failed'
    | 'message.edited'
    | 'reaction.added'
    | 'reaction.removed'
    | 'poll.received'
    | 'poll.failed'
    | 'poll.sent'
    | 'poll.delivered'
    | 'poll.read'
    | 'poll.updated'
    | 'poll.vote.added'
    | 'poll.vote.removed'
    | 'poll.reaction.added'
    | 'participant.added'
    | 'participant.removed'
    | 'chat.created'
    | 'chat.group_name_updated'
    | 'chat.group_icon_updated'
    | 'chat.group_name_update_failed'
    | 'chat.group_icon_update_failed'
    | 'chat.background_updated'
    | 'chat.background_update_failed'
    | 'chat.typing_indicator.started'
    | 'chat.typing_indicator.stopped'
    | 'phone_number.status_updated'
    | 'phone_number.assigned'
    | 'phone_number.released'
    | 'phone_number.line_type_updated'
    | 'contact_card.received'
    | 'location.sharing.started'
    | 'location.sharing.stopped'
    | 'payment.succeeded'
    | 'payment.canceled'
    | 'payment.expired'
    | 'payment.declined'
    | 'payment.authorized'
    | 'connection.created'
    | 'connection.revoked';

  /**
   * Partner identifier. Present on all webhooks for cross-referencing.
   */
  partner_id: string;

  /**
   * Trace ID for debugging and correlation across systems.
   */
  trace_id: string;

  /**
   * Date-based webhook payload version. Determined by the `?version=` query
   * parameter in your webhook subscription URL. If no version parameter is
   * specified, defaults based on subscription creation date.
   */
  webhook_version: string;
}

export namespace APITokenDeletedWebhookEvent {
  /**
   * A change on your account, the same change shown on your Activity page. Every
   * event carries `summary`, `occurred_at`, `actor` and `origin`. The object fields
   * (`api_token`, `webhook_subscription`, `environment`, `contact_card`,
   * `phone_number`, `team_member`) identify what changed; on update events `change`
   * describes the transition. Created and deleted events carry only the object that
   * was created or deleted. Fields are absent when they don't apply; `null` appears
   * only inside `change`.
   */
  export interface Data {
    /**
     * Who made the change. `team_member` carries the member's id, name and email;
     * other types carry no identity. `system` is a change made by Linq, matching
     * "System" on your Activity page. `unknown` means the actor could not be
     * identified.
     */
    actor: Data.Actor;

    /**
     * When the change happened.
     */
    occurred_at: string;

    /**
     * Where the change was made.
     */
    origin: 'dashboard' | 'api' | 'linq';

    /**
     * Human-readable label, identical to the Activity page. For display only; the
     * wording may change without a new webhook version.
     */
    summary: string;

    /**
     * The API token that changed.
     */
    api_token?: Data.APIToken;

    /**
     * The transition an update event describes: `from` is the value before and `to`
     * the value after. Present only on update events (`*.updated`, `*.renamed`,
     * `*_changed`, `api_token.expiry_scheduled`, `environment.line_moved`,
     * `webhook_subscription.routing_headers_*`); created, deleted, enabled, disabled,
     * expired and activated events never carry it. `null` means none: `to: null` means
     * cleared and `from: null` means first set. The value type depends on the event
     * and is given in each event's description. `contact_card.updated` uses
     * `first_name`, `last_name` and `image_url` instead of `from` and `to`, each
     * present only when that field changed.
     */
    change?: Data.Change;

    /**
     * The contact card that changed.
     */
    contact_card?: Data.ContactCard;

    /**
     * An environment, identified by name. Production is
     * `{"name": "Production", "type": "environment"}`; a named environment you created
     * (e.g. "Staging") looks the same shape, just with its own name.
     */
    environment?: Data.Environment;

    /**
     * Lines moved to Production when an environment was deleted.
     */
    lines_moved_to_production?: number;

    /**
     * How the team member signed in. `code` is a one-time code sent by email or text.
     * Only on `team_member.signed_in`.
     */
    method?: 'code' | 'sso' | 'google' | 'apple' | 'linkedin';

    /**
     * The line the change is about, in E.164 format.
     */
    phone_number?: string;

    /**
     * The team member the event is about.
     */
    team_member?: Data.TeamMember;

    /**
     * API tokens revoked when an environment was deleted.
     */
    tokens_revoked?: number;

    /**
     * The webhook subscription that changed.
     */
    webhook_subscription?: Data.WebhookSubscription;
  }

  export namespace Data {
    /**
     * Who made the change. `team_member` carries the member's id, name and email;
     * other types carry no identity. `system` is a change made by Linq, matching
     * "System" on your Activity page. `unknown` means the actor could not be
     * identified.
     */
    export interface Actor {
      type: 'team_member' | 'api' | 'system' | 'unknown';

      /**
       * Team member's user ID. Only for `team_member`.
       */
      id?: string;

      /**
       * Team member's email. Only for `team_member`.
       */
      email?: string;

      /**
       * Team member's name. Only for `team_member`.
       */
      name?: string;
    }

    /**
     * The API token that changed.
     */
    export interface APIToken {
      id: string;

      /**
       * When the token expires; null if it never does.
       */
      expires_at: string | null;

      /**
       * The token's visible prefix.
       */
      token_prefix: string;

      /**
       * Absent when the token has no name.
       */
      name?: string;
    }

    /**
     * The transition an update event describes: `from` is the value before and `to`
     * the value after. Present only on update events (`*.updated`, `*.renamed`,
     * `*_changed`, `api_token.expiry_scheduled`, `environment.line_moved`,
     * `webhook_subscription.routing_headers_*`); created, deleted, enabled, disabled,
     * expired and activated events never carry it. `null` means none: `to: null` means
     * cleared and `from: null` means first set. The value type depends on the event
     * and is given in each event's description. `contact_card.updated` uses
     * `first_name`, `last_name` and `image_url` instead of `from` and `to`, each
     * present only when that field changed.
     */
    export interface Change {
      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      first_name?: Change.FirstName;

      /**
       * The value before the change; null when there was none.
       */
      from?: unknown;

      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      image_url?: Change.ImageURL;

      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      last_name?: Change.LastName;

      /**
       * The value after the change; null when it was cleared.
       */
      to?: unknown;
    }

    export namespace Change {
      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      export interface FirstName {
        /**
         * The value before the change; null when the card had none.
         */
        from: string | null;

        /**
         * The value after the change; null when it was removed.
         */
        to: string | null;
      }

      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      export interface ImageURL {
        /**
         * The value before the change; null when the card had none.
         */
        from: string | null;

        /**
         * The value after the change; null when it was removed.
         */
        to: string | null;
      }

      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      export interface LastName {
        /**
         * The value before the change; null when the card had none.
         */
        from: string | null;

        /**
         * The value after the change; null when it was removed.
         */
        to: string | null;
      }
    }

    /**
     * The contact card that changed.
     */
    export interface ContactCard {
      id: string;

      first_name: string;

      /**
       * Null when the card has no photo.
       */
      image_url: string | null;

      /**
       * Null when the card has no last name.
       */
      last_name: string | null;
    }

    /**
     * An environment, identified by name. Production is
     * `{"name": "Production", "type": "environment"}`; a named environment you created
     * (e.g. "Staging") looks the same shape, just with its own name.
     */
    export interface Environment {
      name: string;

      type: 'environment';
    }

    /**
     * The team member the event is about.
     */
    export interface TeamMember {
      /**
       * The team member's user ID.
       */
      id: string;

      /**
       * Absent when the member has no name.
       */
      name?: string;

      /**
       * Role the member joined with. Only on `team_member.added`.
       */
      role?: 'admin' | 'manager' | 'member';
    }

    /**
     * The webhook subscription that changed.
     */
    export interface WebhookSubscription {
      id: string;

      /**
       * Event types it listens for. Only on `webhook_subscription.created`.
       */
      events?: Array<string>;

      /**
       * Sent without credentials, query string or fragment.
       */
      target_url?: string;
    }
  }
}

/**
 * Webhook payload for account events. One event type per kind of account change.
 * `event_id` is the same on every retry and on every subscription the event is
 * delivered to; use it to deduplicate. `created_at` is when the webhook was
 * created and `data.occurred_at` when the change happened. Events are not
 * guaranteed to arrive in order. Delivery is best-effort: if a delivery still
 * fails after retries, the change remains on your Activity page. Changes to
 * webhook subscriptions are account events too, so a subscription to
 * `webhook_subscription.*` events receives an event about the subscription that
 * was just created or edited.
 */
export interface EnvironmentCreatedWebhookEvent {
  /**
   * API version for the webhook payload format
   */
  api_version: string;

  /**
   * When the event was created
   */
  created_at: string;

  /**
   * A change on your account, the same change shown on your Activity page. Every
   * event carries `summary`, `occurred_at`, `actor` and `origin`. The object fields
   * (`api_token`, `webhook_subscription`, `environment`, `contact_card`,
   * `phone_number`, `team_member`) identify what changed; on update events `change`
   * describes the transition. Created and deleted events carry only the object that
   * was created or deleted. Fields are absent when they don't apply; `null` appears
   * only inside `change`.
   */
  data: EnvironmentCreatedWebhookEvent.Data;

  /**
   * Unique identifier for this event (for deduplication)
   */
  event_id: string;

  event_type:
    | 'zero_day_retention.updated'
    | 'phone_number.forwarding_updated'
    | 'environment.line_moved'
    | 'contact_card.created'
    | 'contact_card.updated'
    | 'contact_card.deleted'
    | 'api_token.created'
    | 'api_token.renamed'
    | 'api_token.expiry_scheduled'
    | 'api_token.expired'
    | 'api_token.activated'
    | 'api_token.deleted'
    | 'environment.created'
    | 'environment.renamed'
    | 'environment.deleted'
    | 'webhook_subscription.created'
    | 'webhook_subscription.deleted'
    | 'webhook_subscription.target_url_changed'
    | 'webhook_subscription.enabled'
    | 'webhook_subscription.disabled'
    | 'webhook_subscription.events.updated'
    | 'webhook_subscription.phone_numbers.updated'
    | 'webhook_subscription.routing_headers_set'
    | 'webhook_subscription.routing_headers_cleared'
    | 'team_member.added'
    | 'team_member.signed_in'
    | 'team_member.signed_out'
    | 'message.sent'
    | 'message.received'
    | 'message.read'
    | 'message.delivered'
    | 'message.failed'
    | 'message.edited'
    | 'reaction.added'
    | 'reaction.removed'
    | 'poll.received'
    | 'poll.failed'
    | 'poll.sent'
    | 'poll.delivered'
    | 'poll.read'
    | 'poll.updated'
    | 'poll.vote.added'
    | 'poll.vote.removed'
    | 'poll.reaction.added'
    | 'participant.added'
    | 'participant.removed'
    | 'chat.created'
    | 'chat.group_name_updated'
    | 'chat.group_icon_updated'
    | 'chat.group_name_update_failed'
    | 'chat.group_icon_update_failed'
    | 'chat.background_updated'
    | 'chat.background_update_failed'
    | 'chat.typing_indicator.started'
    | 'chat.typing_indicator.stopped'
    | 'phone_number.status_updated'
    | 'phone_number.assigned'
    | 'phone_number.released'
    | 'phone_number.line_type_updated'
    | 'contact_card.received'
    | 'location.sharing.started'
    | 'location.sharing.stopped'
    | 'payment.succeeded'
    | 'payment.canceled'
    | 'payment.expired'
    | 'payment.declined'
    | 'payment.authorized'
    | 'connection.created'
    | 'connection.revoked';

  /**
   * Partner identifier. Present on all webhooks for cross-referencing.
   */
  partner_id: string;

  /**
   * Trace ID for debugging and correlation across systems.
   */
  trace_id: string;

  /**
   * Date-based webhook payload version. Determined by the `?version=` query
   * parameter in your webhook subscription URL. If no version parameter is
   * specified, defaults based on subscription creation date.
   */
  webhook_version: string;
}

export namespace EnvironmentCreatedWebhookEvent {
  /**
   * A change on your account, the same change shown on your Activity page. Every
   * event carries `summary`, `occurred_at`, `actor` and `origin`. The object fields
   * (`api_token`, `webhook_subscription`, `environment`, `contact_card`,
   * `phone_number`, `team_member`) identify what changed; on update events `change`
   * describes the transition. Created and deleted events carry only the object that
   * was created or deleted. Fields are absent when they don't apply; `null` appears
   * only inside `change`.
   */
  export interface Data {
    /**
     * Who made the change. `team_member` carries the member's id, name and email;
     * other types carry no identity. `system` is a change made by Linq, matching
     * "System" on your Activity page. `unknown` means the actor could not be
     * identified.
     */
    actor: Data.Actor;

    /**
     * When the change happened.
     */
    occurred_at: string;

    /**
     * Where the change was made.
     */
    origin: 'dashboard' | 'api' | 'linq';

    /**
     * Human-readable label, identical to the Activity page. For display only; the
     * wording may change without a new webhook version.
     */
    summary: string;

    /**
     * The API token that changed.
     */
    api_token?: Data.APIToken;

    /**
     * The transition an update event describes: `from` is the value before and `to`
     * the value after. Present only on update events (`*.updated`, `*.renamed`,
     * `*_changed`, `api_token.expiry_scheduled`, `environment.line_moved`,
     * `webhook_subscription.routing_headers_*`); created, deleted, enabled, disabled,
     * expired and activated events never carry it. `null` means none: `to: null` means
     * cleared and `from: null` means first set. The value type depends on the event
     * and is given in each event's description. `contact_card.updated` uses
     * `first_name`, `last_name` and `image_url` instead of `from` and `to`, each
     * present only when that field changed.
     */
    change?: Data.Change;

    /**
     * The contact card that changed.
     */
    contact_card?: Data.ContactCard;

    /**
     * An environment, identified by name. Production is
     * `{"name": "Production", "type": "environment"}`; a named environment you created
     * (e.g. "Staging") looks the same shape, just with its own name.
     */
    environment?: Data.Environment;

    /**
     * Lines moved to Production when an environment was deleted.
     */
    lines_moved_to_production?: number;

    /**
     * How the team member signed in. `code` is a one-time code sent by email or text.
     * Only on `team_member.signed_in`.
     */
    method?: 'code' | 'sso' | 'google' | 'apple' | 'linkedin';

    /**
     * The line the change is about, in E.164 format.
     */
    phone_number?: string;

    /**
     * The team member the event is about.
     */
    team_member?: Data.TeamMember;

    /**
     * API tokens revoked when an environment was deleted.
     */
    tokens_revoked?: number;

    /**
     * The webhook subscription that changed.
     */
    webhook_subscription?: Data.WebhookSubscription;
  }

  export namespace Data {
    /**
     * Who made the change. `team_member` carries the member's id, name and email;
     * other types carry no identity. `system` is a change made by Linq, matching
     * "System" on your Activity page. `unknown` means the actor could not be
     * identified.
     */
    export interface Actor {
      type: 'team_member' | 'api' | 'system' | 'unknown';

      /**
       * Team member's user ID. Only for `team_member`.
       */
      id?: string;

      /**
       * Team member's email. Only for `team_member`.
       */
      email?: string;

      /**
       * Team member's name. Only for `team_member`.
       */
      name?: string;
    }

    /**
     * The API token that changed.
     */
    export interface APIToken {
      id: string;

      /**
       * When the token expires; null if it never does.
       */
      expires_at: string | null;

      /**
       * The token's visible prefix.
       */
      token_prefix: string;

      /**
       * Absent when the token has no name.
       */
      name?: string;
    }

    /**
     * The transition an update event describes: `from` is the value before and `to`
     * the value after. Present only on update events (`*.updated`, `*.renamed`,
     * `*_changed`, `api_token.expiry_scheduled`, `environment.line_moved`,
     * `webhook_subscription.routing_headers_*`); created, deleted, enabled, disabled,
     * expired and activated events never carry it. `null` means none: `to: null` means
     * cleared and `from: null` means first set. The value type depends on the event
     * and is given in each event's description. `contact_card.updated` uses
     * `first_name`, `last_name` and `image_url` instead of `from` and `to`, each
     * present only when that field changed.
     */
    export interface Change {
      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      first_name?: Change.FirstName;

      /**
       * The value before the change; null when there was none.
       */
      from?: unknown;

      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      image_url?: Change.ImageURL;

      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      last_name?: Change.LastName;

      /**
       * The value after the change; null when it was cleared.
       */
      to?: unknown;
    }

    export namespace Change {
      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      export interface FirstName {
        /**
         * The value before the change; null when the card had none.
         */
        from: string | null;

        /**
         * The value after the change; null when it was removed.
         */
        to: string | null;
      }

      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      export interface ImageURL {
        /**
         * The value before the change; null when the card had none.
         */
        from: string | null;

        /**
         * The value after the change; null when it was removed.
         */
        to: string | null;
      }

      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      export interface LastName {
        /**
         * The value before the change; null when the card had none.
         */
        from: string | null;

        /**
         * The value after the change; null when it was removed.
         */
        to: string | null;
      }
    }

    /**
     * The contact card that changed.
     */
    export interface ContactCard {
      id: string;

      first_name: string;

      /**
       * Null when the card has no photo.
       */
      image_url: string | null;

      /**
       * Null when the card has no last name.
       */
      last_name: string | null;
    }

    /**
     * An environment, identified by name. Production is
     * `{"name": "Production", "type": "environment"}`; a named environment you created
     * (e.g. "Staging") looks the same shape, just with its own name.
     */
    export interface Environment {
      name: string;

      type: 'environment';
    }

    /**
     * The team member the event is about.
     */
    export interface TeamMember {
      /**
       * The team member's user ID.
       */
      id: string;

      /**
       * Absent when the member has no name.
       */
      name?: string;

      /**
       * Role the member joined with. Only on `team_member.added`.
       */
      role?: 'admin' | 'manager' | 'member';
    }

    /**
     * The webhook subscription that changed.
     */
    export interface WebhookSubscription {
      id: string;

      /**
       * Event types it listens for. Only on `webhook_subscription.created`.
       */
      events?: Array<string>;

      /**
       * Sent without credentials, query string or fragment.
       */
      target_url?: string;
    }
  }
}

/**
 * Webhook payload for account events. One event type per kind of account change.
 * `event_id` is the same on every retry and on every subscription the event is
 * delivered to; use it to deduplicate. `created_at` is when the webhook was
 * created and `data.occurred_at` when the change happened. Events are not
 * guaranteed to arrive in order. Delivery is best-effort: if a delivery still
 * fails after retries, the change remains on your Activity page. Changes to
 * webhook subscriptions are account events too, so a subscription to
 * `webhook_subscription.*` events receives an event about the subscription that
 * was just created or edited.
 */
export interface EnvironmentRenamedWebhookEvent {
  /**
   * API version for the webhook payload format
   */
  api_version: string;

  /**
   * When the event was created
   */
  created_at: string;

  /**
   * A change on your account, the same change shown on your Activity page. Every
   * event carries `summary`, `occurred_at`, `actor` and `origin`. The object fields
   * (`api_token`, `webhook_subscription`, `environment`, `contact_card`,
   * `phone_number`, `team_member`) identify what changed; on update events `change`
   * describes the transition. Created and deleted events carry only the object that
   * was created or deleted. Fields are absent when they don't apply; `null` appears
   * only inside `change`.
   */
  data: EnvironmentRenamedWebhookEvent.Data;

  /**
   * Unique identifier for this event (for deduplication)
   */
  event_id: string;

  event_type:
    | 'zero_day_retention.updated'
    | 'phone_number.forwarding_updated'
    | 'environment.line_moved'
    | 'contact_card.created'
    | 'contact_card.updated'
    | 'contact_card.deleted'
    | 'api_token.created'
    | 'api_token.renamed'
    | 'api_token.expiry_scheduled'
    | 'api_token.expired'
    | 'api_token.activated'
    | 'api_token.deleted'
    | 'environment.created'
    | 'environment.renamed'
    | 'environment.deleted'
    | 'webhook_subscription.created'
    | 'webhook_subscription.deleted'
    | 'webhook_subscription.target_url_changed'
    | 'webhook_subscription.enabled'
    | 'webhook_subscription.disabled'
    | 'webhook_subscription.events.updated'
    | 'webhook_subscription.phone_numbers.updated'
    | 'webhook_subscription.routing_headers_set'
    | 'webhook_subscription.routing_headers_cleared'
    | 'team_member.added'
    | 'team_member.signed_in'
    | 'team_member.signed_out'
    | 'message.sent'
    | 'message.received'
    | 'message.read'
    | 'message.delivered'
    | 'message.failed'
    | 'message.edited'
    | 'reaction.added'
    | 'reaction.removed'
    | 'poll.received'
    | 'poll.failed'
    | 'poll.sent'
    | 'poll.delivered'
    | 'poll.read'
    | 'poll.updated'
    | 'poll.vote.added'
    | 'poll.vote.removed'
    | 'poll.reaction.added'
    | 'participant.added'
    | 'participant.removed'
    | 'chat.created'
    | 'chat.group_name_updated'
    | 'chat.group_icon_updated'
    | 'chat.group_name_update_failed'
    | 'chat.group_icon_update_failed'
    | 'chat.background_updated'
    | 'chat.background_update_failed'
    | 'chat.typing_indicator.started'
    | 'chat.typing_indicator.stopped'
    | 'phone_number.status_updated'
    | 'phone_number.assigned'
    | 'phone_number.released'
    | 'phone_number.line_type_updated'
    | 'contact_card.received'
    | 'location.sharing.started'
    | 'location.sharing.stopped'
    | 'payment.succeeded'
    | 'payment.canceled'
    | 'payment.expired'
    | 'payment.declined'
    | 'payment.authorized'
    | 'connection.created'
    | 'connection.revoked';

  /**
   * Partner identifier. Present on all webhooks for cross-referencing.
   */
  partner_id: string;

  /**
   * Trace ID for debugging and correlation across systems.
   */
  trace_id: string;

  /**
   * Date-based webhook payload version. Determined by the `?version=` query
   * parameter in your webhook subscription URL. If no version parameter is
   * specified, defaults based on subscription creation date.
   */
  webhook_version: string;
}

export namespace EnvironmentRenamedWebhookEvent {
  /**
   * A change on your account, the same change shown on your Activity page. Every
   * event carries `summary`, `occurred_at`, `actor` and `origin`. The object fields
   * (`api_token`, `webhook_subscription`, `environment`, `contact_card`,
   * `phone_number`, `team_member`) identify what changed; on update events `change`
   * describes the transition. Created and deleted events carry only the object that
   * was created or deleted. Fields are absent when they don't apply; `null` appears
   * only inside `change`.
   */
  export interface Data {
    /**
     * Who made the change. `team_member` carries the member's id, name and email;
     * other types carry no identity. `system` is a change made by Linq, matching
     * "System" on your Activity page. `unknown` means the actor could not be
     * identified.
     */
    actor: Data.Actor;

    /**
     * When the change happened.
     */
    occurred_at: string;

    /**
     * Where the change was made.
     */
    origin: 'dashboard' | 'api' | 'linq';

    /**
     * Human-readable label, identical to the Activity page. For display only; the
     * wording may change without a new webhook version.
     */
    summary: string;

    /**
     * The API token that changed.
     */
    api_token?: Data.APIToken;

    /**
     * The transition an update event describes: `from` is the value before and `to`
     * the value after. Present only on update events (`*.updated`, `*.renamed`,
     * `*_changed`, `api_token.expiry_scheduled`, `environment.line_moved`,
     * `webhook_subscription.routing_headers_*`); created, deleted, enabled, disabled,
     * expired and activated events never carry it. `null` means none: `to: null` means
     * cleared and `from: null` means first set. The value type depends on the event
     * and is given in each event's description. `contact_card.updated` uses
     * `first_name`, `last_name` and `image_url` instead of `from` and `to`, each
     * present only when that field changed.
     */
    change?: Data.Change;

    /**
     * The contact card that changed.
     */
    contact_card?: Data.ContactCard;

    /**
     * An environment, identified by name. Production is
     * `{"name": "Production", "type": "environment"}`; a named environment you created
     * (e.g. "Staging") looks the same shape, just with its own name.
     */
    environment?: Data.Environment;

    /**
     * Lines moved to Production when an environment was deleted.
     */
    lines_moved_to_production?: number;

    /**
     * How the team member signed in. `code` is a one-time code sent by email or text.
     * Only on `team_member.signed_in`.
     */
    method?: 'code' | 'sso' | 'google' | 'apple' | 'linkedin';

    /**
     * The line the change is about, in E.164 format.
     */
    phone_number?: string;

    /**
     * The team member the event is about.
     */
    team_member?: Data.TeamMember;

    /**
     * API tokens revoked when an environment was deleted.
     */
    tokens_revoked?: number;

    /**
     * The webhook subscription that changed.
     */
    webhook_subscription?: Data.WebhookSubscription;
  }

  export namespace Data {
    /**
     * Who made the change. `team_member` carries the member's id, name and email;
     * other types carry no identity. `system` is a change made by Linq, matching
     * "System" on your Activity page. `unknown` means the actor could not be
     * identified.
     */
    export interface Actor {
      type: 'team_member' | 'api' | 'system' | 'unknown';

      /**
       * Team member's user ID. Only for `team_member`.
       */
      id?: string;

      /**
       * Team member's email. Only for `team_member`.
       */
      email?: string;

      /**
       * Team member's name. Only for `team_member`.
       */
      name?: string;
    }

    /**
     * The API token that changed.
     */
    export interface APIToken {
      id: string;

      /**
       * When the token expires; null if it never does.
       */
      expires_at: string | null;

      /**
       * The token's visible prefix.
       */
      token_prefix: string;

      /**
       * Absent when the token has no name.
       */
      name?: string;
    }

    /**
     * The transition an update event describes: `from` is the value before and `to`
     * the value after. Present only on update events (`*.updated`, `*.renamed`,
     * `*_changed`, `api_token.expiry_scheduled`, `environment.line_moved`,
     * `webhook_subscription.routing_headers_*`); created, deleted, enabled, disabled,
     * expired and activated events never carry it. `null` means none: `to: null` means
     * cleared and `from: null` means first set. The value type depends on the event
     * and is given in each event's description. `contact_card.updated` uses
     * `first_name`, `last_name` and `image_url` instead of `from` and `to`, each
     * present only when that field changed.
     */
    export interface Change {
      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      first_name?: Change.FirstName;

      /**
       * The value before the change; null when there was none.
       */
      from?: unknown;

      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      image_url?: Change.ImageURL;

      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      last_name?: Change.LastName;

      /**
       * The value after the change; null when it was cleared.
       */
      to?: unknown;
    }

    export namespace Change {
      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      export interface FirstName {
        /**
         * The value before the change; null when the card had none.
         */
        from: string | null;

        /**
         * The value after the change; null when it was removed.
         */
        to: string | null;
      }

      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      export interface ImageURL {
        /**
         * The value before the change; null when the card had none.
         */
        from: string | null;

        /**
         * The value after the change; null when it was removed.
         */
        to: string | null;
      }

      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      export interface LastName {
        /**
         * The value before the change; null when the card had none.
         */
        from: string | null;

        /**
         * The value after the change; null when it was removed.
         */
        to: string | null;
      }
    }

    /**
     * The contact card that changed.
     */
    export interface ContactCard {
      id: string;

      first_name: string;

      /**
       * Null when the card has no photo.
       */
      image_url: string | null;

      /**
       * Null when the card has no last name.
       */
      last_name: string | null;
    }

    /**
     * An environment, identified by name. Production is
     * `{"name": "Production", "type": "environment"}`; a named environment you created
     * (e.g. "Staging") looks the same shape, just with its own name.
     */
    export interface Environment {
      name: string;

      type: 'environment';
    }

    /**
     * The team member the event is about.
     */
    export interface TeamMember {
      /**
       * The team member's user ID.
       */
      id: string;

      /**
       * Absent when the member has no name.
       */
      name?: string;

      /**
       * Role the member joined with. Only on `team_member.added`.
       */
      role?: 'admin' | 'manager' | 'member';
    }

    /**
     * The webhook subscription that changed.
     */
    export interface WebhookSubscription {
      id: string;

      /**
       * Event types it listens for. Only on `webhook_subscription.created`.
       */
      events?: Array<string>;

      /**
       * Sent without credentials, query string or fragment.
       */
      target_url?: string;
    }
  }
}

/**
 * Webhook payload for account events. One event type per kind of account change.
 * `event_id` is the same on every retry and on every subscription the event is
 * delivered to; use it to deduplicate. `created_at` is when the webhook was
 * created and `data.occurred_at` when the change happened. Events are not
 * guaranteed to arrive in order. Delivery is best-effort: if a delivery still
 * fails after retries, the change remains on your Activity page. Changes to
 * webhook subscriptions are account events too, so a subscription to
 * `webhook_subscription.*` events receives an event about the subscription that
 * was just created or edited.
 */
export interface EnvironmentDeletedWebhookEvent {
  /**
   * API version for the webhook payload format
   */
  api_version: string;

  /**
   * When the event was created
   */
  created_at: string;

  /**
   * A change on your account, the same change shown on your Activity page. Every
   * event carries `summary`, `occurred_at`, `actor` and `origin`. The object fields
   * (`api_token`, `webhook_subscription`, `environment`, `contact_card`,
   * `phone_number`, `team_member`) identify what changed; on update events `change`
   * describes the transition. Created and deleted events carry only the object that
   * was created or deleted. Fields are absent when they don't apply; `null` appears
   * only inside `change`.
   */
  data: EnvironmentDeletedWebhookEvent.Data;

  /**
   * Unique identifier for this event (for deduplication)
   */
  event_id: string;

  event_type:
    | 'zero_day_retention.updated'
    | 'phone_number.forwarding_updated'
    | 'environment.line_moved'
    | 'contact_card.created'
    | 'contact_card.updated'
    | 'contact_card.deleted'
    | 'api_token.created'
    | 'api_token.renamed'
    | 'api_token.expiry_scheduled'
    | 'api_token.expired'
    | 'api_token.activated'
    | 'api_token.deleted'
    | 'environment.created'
    | 'environment.renamed'
    | 'environment.deleted'
    | 'webhook_subscription.created'
    | 'webhook_subscription.deleted'
    | 'webhook_subscription.target_url_changed'
    | 'webhook_subscription.enabled'
    | 'webhook_subscription.disabled'
    | 'webhook_subscription.events.updated'
    | 'webhook_subscription.phone_numbers.updated'
    | 'webhook_subscription.routing_headers_set'
    | 'webhook_subscription.routing_headers_cleared'
    | 'team_member.added'
    | 'team_member.signed_in'
    | 'team_member.signed_out'
    | 'message.sent'
    | 'message.received'
    | 'message.read'
    | 'message.delivered'
    | 'message.failed'
    | 'message.edited'
    | 'reaction.added'
    | 'reaction.removed'
    | 'poll.received'
    | 'poll.failed'
    | 'poll.sent'
    | 'poll.delivered'
    | 'poll.read'
    | 'poll.updated'
    | 'poll.vote.added'
    | 'poll.vote.removed'
    | 'poll.reaction.added'
    | 'participant.added'
    | 'participant.removed'
    | 'chat.created'
    | 'chat.group_name_updated'
    | 'chat.group_icon_updated'
    | 'chat.group_name_update_failed'
    | 'chat.group_icon_update_failed'
    | 'chat.background_updated'
    | 'chat.background_update_failed'
    | 'chat.typing_indicator.started'
    | 'chat.typing_indicator.stopped'
    | 'phone_number.status_updated'
    | 'phone_number.assigned'
    | 'phone_number.released'
    | 'phone_number.line_type_updated'
    | 'contact_card.received'
    | 'location.sharing.started'
    | 'location.sharing.stopped'
    | 'payment.succeeded'
    | 'payment.canceled'
    | 'payment.expired'
    | 'payment.declined'
    | 'payment.authorized'
    | 'connection.created'
    | 'connection.revoked';

  /**
   * Partner identifier. Present on all webhooks for cross-referencing.
   */
  partner_id: string;

  /**
   * Trace ID for debugging and correlation across systems.
   */
  trace_id: string;

  /**
   * Date-based webhook payload version. Determined by the `?version=` query
   * parameter in your webhook subscription URL. If no version parameter is
   * specified, defaults based on subscription creation date.
   */
  webhook_version: string;
}

export namespace EnvironmentDeletedWebhookEvent {
  /**
   * A change on your account, the same change shown on your Activity page. Every
   * event carries `summary`, `occurred_at`, `actor` and `origin`. The object fields
   * (`api_token`, `webhook_subscription`, `environment`, `contact_card`,
   * `phone_number`, `team_member`) identify what changed; on update events `change`
   * describes the transition. Created and deleted events carry only the object that
   * was created or deleted. Fields are absent when they don't apply; `null` appears
   * only inside `change`.
   */
  export interface Data {
    /**
     * Who made the change. `team_member` carries the member's id, name and email;
     * other types carry no identity. `system` is a change made by Linq, matching
     * "System" on your Activity page. `unknown` means the actor could not be
     * identified.
     */
    actor: Data.Actor;

    /**
     * When the change happened.
     */
    occurred_at: string;

    /**
     * Where the change was made.
     */
    origin: 'dashboard' | 'api' | 'linq';

    /**
     * Human-readable label, identical to the Activity page. For display only; the
     * wording may change without a new webhook version.
     */
    summary: string;

    /**
     * The API token that changed.
     */
    api_token?: Data.APIToken;

    /**
     * The transition an update event describes: `from` is the value before and `to`
     * the value after. Present only on update events (`*.updated`, `*.renamed`,
     * `*_changed`, `api_token.expiry_scheduled`, `environment.line_moved`,
     * `webhook_subscription.routing_headers_*`); created, deleted, enabled, disabled,
     * expired and activated events never carry it. `null` means none: `to: null` means
     * cleared and `from: null` means first set. The value type depends on the event
     * and is given in each event's description. `contact_card.updated` uses
     * `first_name`, `last_name` and `image_url` instead of `from` and `to`, each
     * present only when that field changed.
     */
    change?: Data.Change;

    /**
     * The contact card that changed.
     */
    contact_card?: Data.ContactCard;

    /**
     * An environment, identified by name. Production is
     * `{"name": "Production", "type": "environment"}`; a named environment you created
     * (e.g. "Staging") looks the same shape, just with its own name.
     */
    environment?: Data.Environment;

    /**
     * Lines moved to Production when an environment was deleted.
     */
    lines_moved_to_production?: number;

    /**
     * How the team member signed in. `code` is a one-time code sent by email or text.
     * Only on `team_member.signed_in`.
     */
    method?: 'code' | 'sso' | 'google' | 'apple' | 'linkedin';

    /**
     * The line the change is about, in E.164 format.
     */
    phone_number?: string;

    /**
     * The team member the event is about.
     */
    team_member?: Data.TeamMember;

    /**
     * API tokens revoked when an environment was deleted.
     */
    tokens_revoked?: number;

    /**
     * The webhook subscription that changed.
     */
    webhook_subscription?: Data.WebhookSubscription;
  }

  export namespace Data {
    /**
     * Who made the change. `team_member` carries the member's id, name and email;
     * other types carry no identity. `system` is a change made by Linq, matching
     * "System" on your Activity page. `unknown` means the actor could not be
     * identified.
     */
    export interface Actor {
      type: 'team_member' | 'api' | 'system' | 'unknown';

      /**
       * Team member's user ID. Only for `team_member`.
       */
      id?: string;

      /**
       * Team member's email. Only for `team_member`.
       */
      email?: string;

      /**
       * Team member's name. Only for `team_member`.
       */
      name?: string;
    }

    /**
     * The API token that changed.
     */
    export interface APIToken {
      id: string;

      /**
       * When the token expires; null if it never does.
       */
      expires_at: string | null;

      /**
       * The token's visible prefix.
       */
      token_prefix: string;

      /**
       * Absent when the token has no name.
       */
      name?: string;
    }

    /**
     * The transition an update event describes: `from` is the value before and `to`
     * the value after. Present only on update events (`*.updated`, `*.renamed`,
     * `*_changed`, `api_token.expiry_scheduled`, `environment.line_moved`,
     * `webhook_subscription.routing_headers_*`); created, deleted, enabled, disabled,
     * expired and activated events never carry it. `null` means none: `to: null` means
     * cleared and `from: null` means first set. The value type depends on the event
     * and is given in each event's description. `contact_card.updated` uses
     * `first_name`, `last_name` and `image_url` instead of `from` and `to`, each
     * present only when that field changed.
     */
    export interface Change {
      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      first_name?: Change.FirstName;

      /**
       * The value before the change; null when there was none.
       */
      from?: unknown;

      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      image_url?: Change.ImageURL;

      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      last_name?: Change.LastName;

      /**
       * The value after the change; null when it was cleared.
       */
      to?: unknown;
    }

    export namespace Change {
      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      export interface FirstName {
        /**
         * The value before the change; null when the card had none.
         */
        from: string | null;

        /**
         * The value after the change; null when it was removed.
         */
        to: string | null;
      }

      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      export interface ImageURL {
        /**
         * The value before the change; null when the card had none.
         */
        from: string | null;

        /**
         * The value after the change; null when it was removed.
         */
        to: string | null;
      }

      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      export interface LastName {
        /**
         * The value before the change; null when the card had none.
         */
        from: string | null;

        /**
         * The value after the change; null when it was removed.
         */
        to: string | null;
      }
    }

    /**
     * The contact card that changed.
     */
    export interface ContactCard {
      id: string;

      first_name: string;

      /**
       * Null when the card has no photo.
       */
      image_url: string | null;

      /**
       * Null when the card has no last name.
       */
      last_name: string | null;
    }

    /**
     * An environment, identified by name. Production is
     * `{"name": "Production", "type": "environment"}`; a named environment you created
     * (e.g. "Staging") looks the same shape, just with its own name.
     */
    export interface Environment {
      name: string;

      type: 'environment';
    }

    /**
     * The team member the event is about.
     */
    export interface TeamMember {
      /**
       * The team member's user ID.
       */
      id: string;

      /**
       * Absent when the member has no name.
       */
      name?: string;

      /**
       * Role the member joined with. Only on `team_member.added`.
       */
      role?: 'admin' | 'manager' | 'member';
    }

    /**
     * The webhook subscription that changed.
     */
    export interface WebhookSubscription {
      id: string;

      /**
       * Event types it listens for. Only on `webhook_subscription.created`.
       */
      events?: Array<string>;

      /**
       * Sent without credentials, query string or fragment.
       */
      target_url?: string;
    }
  }
}

/**
 * Webhook payload for account events. One event type per kind of account change.
 * `event_id` is the same on every retry and on every subscription the event is
 * delivered to; use it to deduplicate. `created_at` is when the webhook was
 * created and `data.occurred_at` when the change happened. Events are not
 * guaranteed to arrive in order. Delivery is best-effort: if a delivery still
 * fails after retries, the change remains on your Activity page. Changes to
 * webhook subscriptions are account events too, so a subscription to
 * `webhook_subscription.*` events receives an event about the subscription that
 * was just created or edited.
 */
export interface WebhookSubscriptionCreatedWebhookEvent {
  /**
   * API version for the webhook payload format
   */
  api_version: string;

  /**
   * When the event was created
   */
  created_at: string;

  /**
   * A change on your account, the same change shown on your Activity page. Every
   * event carries `summary`, `occurred_at`, `actor` and `origin`. The object fields
   * (`api_token`, `webhook_subscription`, `environment`, `contact_card`,
   * `phone_number`, `team_member`) identify what changed; on update events `change`
   * describes the transition. Created and deleted events carry only the object that
   * was created or deleted. Fields are absent when they don't apply; `null` appears
   * only inside `change`.
   */
  data: WebhookSubscriptionCreatedWebhookEvent.Data;

  /**
   * Unique identifier for this event (for deduplication)
   */
  event_id: string;

  event_type:
    | 'zero_day_retention.updated'
    | 'phone_number.forwarding_updated'
    | 'environment.line_moved'
    | 'contact_card.created'
    | 'contact_card.updated'
    | 'contact_card.deleted'
    | 'api_token.created'
    | 'api_token.renamed'
    | 'api_token.expiry_scheduled'
    | 'api_token.expired'
    | 'api_token.activated'
    | 'api_token.deleted'
    | 'environment.created'
    | 'environment.renamed'
    | 'environment.deleted'
    | 'webhook_subscription.created'
    | 'webhook_subscription.deleted'
    | 'webhook_subscription.target_url_changed'
    | 'webhook_subscription.enabled'
    | 'webhook_subscription.disabled'
    | 'webhook_subscription.events.updated'
    | 'webhook_subscription.phone_numbers.updated'
    | 'webhook_subscription.routing_headers_set'
    | 'webhook_subscription.routing_headers_cleared'
    | 'team_member.added'
    | 'team_member.signed_in'
    | 'team_member.signed_out'
    | 'message.sent'
    | 'message.received'
    | 'message.read'
    | 'message.delivered'
    | 'message.failed'
    | 'message.edited'
    | 'reaction.added'
    | 'reaction.removed'
    | 'poll.received'
    | 'poll.failed'
    | 'poll.sent'
    | 'poll.delivered'
    | 'poll.read'
    | 'poll.updated'
    | 'poll.vote.added'
    | 'poll.vote.removed'
    | 'poll.reaction.added'
    | 'participant.added'
    | 'participant.removed'
    | 'chat.created'
    | 'chat.group_name_updated'
    | 'chat.group_icon_updated'
    | 'chat.group_name_update_failed'
    | 'chat.group_icon_update_failed'
    | 'chat.background_updated'
    | 'chat.background_update_failed'
    | 'chat.typing_indicator.started'
    | 'chat.typing_indicator.stopped'
    | 'phone_number.status_updated'
    | 'phone_number.assigned'
    | 'phone_number.released'
    | 'phone_number.line_type_updated'
    | 'contact_card.received'
    | 'location.sharing.started'
    | 'location.sharing.stopped'
    | 'payment.succeeded'
    | 'payment.canceled'
    | 'payment.expired'
    | 'payment.declined'
    | 'payment.authorized'
    | 'connection.created'
    | 'connection.revoked';

  /**
   * Partner identifier. Present on all webhooks for cross-referencing.
   */
  partner_id: string;

  /**
   * Trace ID for debugging and correlation across systems.
   */
  trace_id: string;

  /**
   * Date-based webhook payload version. Determined by the `?version=` query
   * parameter in your webhook subscription URL. If no version parameter is
   * specified, defaults based on subscription creation date.
   */
  webhook_version: string;
}

export namespace WebhookSubscriptionCreatedWebhookEvent {
  /**
   * A change on your account, the same change shown on your Activity page. Every
   * event carries `summary`, `occurred_at`, `actor` and `origin`. The object fields
   * (`api_token`, `webhook_subscription`, `environment`, `contact_card`,
   * `phone_number`, `team_member`) identify what changed; on update events `change`
   * describes the transition. Created and deleted events carry only the object that
   * was created or deleted. Fields are absent when they don't apply; `null` appears
   * only inside `change`.
   */
  export interface Data {
    /**
     * Who made the change. `team_member` carries the member's id, name and email;
     * other types carry no identity. `system` is a change made by Linq, matching
     * "System" on your Activity page. `unknown` means the actor could not be
     * identified.
     */
    actor: Data.Actor;

    /**
     * When the change happened.
     */
    occurred_at: string;

    /**
     * Where the change was made.
     */
    origin: 'dashboard' | 'api' | 'linq';

    /**
     * Human-readable label, identical to the Activity page. For display only; the
     * wording may change without a new webhook version.
     */
    summary: string;

    /**
     * The API token that changed.
     */
    api_token?: Data.APIToken;

    /**
     * The transition an update event describes: `from` is the value before and `to`
     * the value after. Present only on update events (`*.updated`, `*.renamed`,
     * `*_changed`, `api_token.expiry_scheduled`, `environment.line_moved`,
     * `webhook_subscription.routing_headers_*`); created, deleted, enabled, disabled,
     * expired and activated events never carry it. `null` means none: `to: null` means
     * cleared and `from: null` means first set. The value type depends on the event
     * and is given in each event's description. `contact_card.updated` uses
     * `first_name`, `last_name` and `image_url` instead of `from` and `to`, each
     * present only when that field changed.
     */
    change?: Data.Change;

    /**
     * The contact card that changed.
     */
    contact_card?: Data.ContactCard;

    /**
     * An environment, identified by name. Production is
     * `{"name": "Production", "type": "environment"}`; a named environment you created
     * (e.g. "Staging") looks the same shape, just with its own name.
     */
    environment?: Data.Environment;

    /**
     * Lines moved to Production when an environment was deleted.
     */
    lines_moved_to_production?: number;

    /**
     * How the team member signed in. `code` is a one-time code sent by email or text.
     * Only on `team_member.signed_in`.
     */
    method?: 'code' | 'sso' | 'google' | 'apple' | 'linkedin';

    /**
     * The line the change is about, in E.164 format.
     */
    phone_number?: string;

    /**
     * The team member the event is about.
     */
    team_member?: Data.TeamMember;

    /**
     * API tokens revoked when an environment was deleted.
     */
    tokens_revoked?: number;

    /**
     * The webhook subscription that changed.
     */
    webhook_subscription?: Data.WebhookSubscription;
  }

  export namespace Data {
    /**
     * Who made the change. `team_member` carries the member's id, name and email;
     * other types carry no identity. `system` is a change made by Linq, matching
     * "System" on your Activity page. `unknown` means the actor could not be
     * identified.
     */
    export interface Actor {
      type: 'team_member' | 'api' | 'system' | 'unknown';

      /**
       * Team member's user ID. Only for `team_member`.
       */
      id?: string;

      /**
       * Team member's email. Only for `team_member`.
       */
      email?: string;

      /**
       * Team member's name. Only for `team_member`.
       */
      name?: string;
    }

    /**
     * The API token that changed.
     */
    export interface APIToken {
      id: string;

      /**
       * When the token expires; null if it never does.
       */
      expires_at: string | null;

      /**
       * The token's visible prefix.
       */
      token_prefix: string;

      /**
       * Absent when the token has no name.
       */
      name?: string;
    }

    /**
     * The transition an update event describes: `from` is the value before and `to`
     * the value after. Present only on update events (`*.updated`, `*.renamed`,
     * `*_changed`, `api_token.expiry_scheduled`, `environment.line_moved`,
     * `webhook_subscription.routing_headers_*`); created, deleted, enabled, disabled,
     * expired and activated events never carry it. `null` means none: `to: null` means
     * cleared and `from: null` means first set. The value type depends on the event
     * and is given in each event's description. `contact_card.updated` uses
     * `first_name`, `last_name` and `image_url` instead of `from` and `to`, each
     * present only when that field changed.
     */
    export interface Change {
      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      first_name?: Change.FirstName;

      /**
       * The value before the change; null when there was none.
       */
      from?: unknown;

      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      image_url?: Change.ImageURL;

      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      last_name?: Change.LastName;

      /**
       * The value after the change; null when it was cleared.
       */
      to?: unknown;
    }

    export namespace Change {
      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      export interface FirstName {
        /**
         * The value before the change; null when the card had none.
         */
        from: string | null;

        /**
         * The value after the change; null when it was removed.
         */
        to: string | null;
      }

      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      export interface ImageURL {
        /**
         * The value before the change; null when the card had none.
         */
        from: string | null;

        /**
         * The value after the change; null when it was removed.
         */
        to: string | null;
      }

      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      export interface LastName {
        /**
         * The value before the change; null when the card had none.
         */
        from: string | null;

        /**
         * The value after the change; null when it was removed.
         */
        to: string | null;
      }
    }

    /**
     * The contact card that changed.
     */
    export interface ContactCard {
      id: string;

      first_name: string;

      /**
       * Null when the card has no photo.
       */
      image_url: string | null;

      /**
       * Null when the card has no last name.
       */
      last_name: string | null;
    }

    /**
     * An environment, identified by name. Production is
     * `{"name": "Production", "type": "environment"}`; a named environment you created
     * (e.g. "Staging") looks the same shape, just with its own name.
     */
    export interface Environment {
      name: string;

      type: 'environment';
    }

    /**
     * The team member the event is about.
     */
    export interface TeamMember {
      /**
       * The team member's user ID.
       */
      id: string;

      /**
       * Absent when the member has no name.
       */
      name?: string;

      /**
       * Role the member joined with. Only on `team_member.added`.
       */
      role?: 'admin' | 'manager' | 'member';
    }

    /**
     * The webhook subscription that changed.
     */
    export interface WebhookSubscription {
      id: string;

      /**
       * Event types it listens for. Only on `webhook_subscription.created`.
       */
      events?: Array<string>;

      /**
       * Sent without credentials, query string or fragment.
       */
      target_url?: string;
    }
  }
}

/**
 * Webhook payload for account events. One event type per kind of account change.
 * `event_id` is the same on every retry and on every subscription the event is
 * delivered to; use it to deduplicate. `created_at` is when the webhook was
 * created and `data.occurred_at` when the change happened. Events are not
 * guaranteed to arrive in order. Delivery is best-effort: if a delivery still
 * fails after retries, the change remains on your Activity page. Changes to
 * webhook subscriptions are account events too, so a subscription to
 * `webhook_subscription.*` events receives an event about the subscription that
 * was just created or edited.
 */
export interface WebhookSubscriptionDeletedWebhookEvent {
  /**
   * API version for the webhook payload format
   */
  api_version: string;

  /**
   * When the event was created
   */
  created_at: string;

  /**
   * A change on your account, the same change shown on your Activity page. Every
   * event carries `summary`, `occurred_at`, `actor` and `origin`. The object fields
   * (`api_token`, `webhook_subscription`, `environment`, `contact_card`,
   * `phone_number`, `team_member`) identify what changed; on update events `change`
   * describes the transition. Created and deleted events carry only the object that
   * was created or deleted. Fields are absent when they don't apply; `null` appears
   * only inside `change`.
   */
  data: WebhookSubscriptionDeletedWebhookEvent.Data;

  /**
   * Unique identifier for this event (for deduplication)
   */
  event_id: string;

  event_type:
    | 'zero_day_retention.updated'
    | 'phone_number.forwarding_updated'
    | 'environment.line_moved'
    | 'contact_card.created'
    | 'contact_card.updated'
    | 'contact_card.deleted'
    | 'api_token.created'
    | 'api_token.renamed'
    | 'api_token.expiry_scheduled'
    | 'api_token.expired'
    | 'api_token.activated'
    | 'api_token.deleted'
    | 'environment.created'
    | 'environment.renamed'
    | 'environment.deleted'
    | 'webhook_subscription.created'
    | 'webhook_subscription.deleted'
    | 'webhook_subscription.target_url_changed'
    | 'webhook_subscription.enabled'
    | 'webhook_subscription.disabled'
    | 'webhook_subscription.events.updated'
    | 'webhook_subscription.phone_numbers.updated'
    | 'webhook_subscription.routing_headers_set'
    | 'webhook_subscription.routing_headers_cleared'
    | 'team_member.added'
    | 'team_member.signed_in'
    | 'team_member.signed_out'
    | 'message.sent'
    | 'message.received'
    | 'message.read'
    | 'message.delivered'
    | 'message.failed'
    | 'message.edited'
    | 'reaction.added'
    | 'reaction.removed'
    | 'poll.received'
    | 'poll.failed'
    | 'poll.sent'
    | 'poll.delivered'
    | 'poll.read'
    | 'poll.updated'
    | 'poll.vote.added'
    | 'poll.vote.removed'
    | 'poll.reaction.added'
    | 'participant.added'
    | 'participant.removed'
    | 'chat.created'
    | 'chat.group_name_updated'
    | 'chat.group_icon_updated'
    | 'chat.group_name_update_failed'
    | 'chat.group_icon_update_failed'
    | 'chat.background_updated'
    | 'chat.background_update_failed'
    | 'chat.typing_indicator.started'
    | 'chat.typing_indicator.stopped'
    | 'phone_number.status_updated'
    | 'phone_number.assigned'
    | 'phone_number.released'
    | 'phone_number.line_type_updated'
    | 'contact_card.received'
    | 'location.sharing.started'
    | 'location.sharing.stopped'
    | 'payment.succeeded'
    | 'payment.canceled'
    | 'payment.expired'
    | 'payment.declined'
    | 'payment.authorized'
    | 'connection.created'
    | 'connection.revoked';

  /**
   * Partner identifier. Present on all webhooks for cross-referencing.
   */
  partner_id: string;

  /**
   * Trace ID for debugging and correlation across systems.
   */
  trace_id: string;

  /**
   * Date-based webhook payload version. Determined by the `?version=` query
   * parameter in your webhook subscription URL. If no version parameter is
   * specified, defaults based on subscription creation date.
   */
  webhook_version: string;
}

export namespace WebhookSubscriptionDeletedWebhookEvent {
  /**
   * A change on your account, the same change shown on your Activity page. Every
   * event carries `summary`, `occurred_at`, `actor` and `origin`. The object fields
   * (`api_token`, `webhook_subscription`, `environment`, `contact_card`,
   * `phone_number`, `team_member`) identify what changed; on update events `change`
   * describes the transition. Created and deleted events carry only the object that
   * was created or deleted. Fields are absent when they don't apply; `null` appears
   * only inside `change`.
   */
  export interface Data {
    /**
     * Who made the change. `team_member` carries the member's id, name and email;
     * other types carry no identity. `system` is a change made by Linq, matching
     * "System" on your Activity page. `unknown` means the actor could not be
     * identified.
     */
    actor: Data.Actor;

    /**
     * When the change happened.
     */
    occurred_at: string;

    /**
     * Where the change was made.
     */
    origin: 'dashboard' | 'api' | 'linq';

    /**
     * Human-readable label, identical to the Activity page. For display only; the
     * wording may change without a new webhook version.
     */
    summary: string;

    /**
     * The API token that changed.
     */
    api_token?: Data.APIToken;

    /**
     * The transition an update event describes: `from` is the value before and `to`
     * the value after. Present only on update events (`*.updated`, `*.renamed`,
     * `*_changed`, `api_token.expiry_scheduled`, `environment.line_moved`,
     * `webhook_subscription.routing_headers_*`); created, deleted, enabled, disabled,
     * expired and activated events never carry it. `null` means none: `to: null` means
     * cleared and `from: null` means first set. The value type depends on the event
     * and is given in each event's description. `contact_card.updated` uses
     * `first_name`, `last_name` and `image_url` instead of `from` and `to`, each
     * present only when that field changed.
     */
    change?: Data.Change;

    /**
     * The contact card that changed.
     */
    contact_card?: Data.ContactCard;

    /**
     * An environment, identified by name. Production is
     * `{"name": "Production", "type": "environment"}`; a named environment you created
     * (e.g. "Staging") looks the same shape, just with its own name.
     */
    environment?: Data.Environment;

    /**
     * Lines moved to Production when an environment was deleted.
     */
    lines_moved_to_production?: number;

    /**
     * How the team member signed in. `code` is a one-time code sent by email or text.
     * Only on `team_member.signed_in`.
     */
    method?: 'code' | 'sso' | 'google' | 'apple' | 'linkedin';

    /**
     * The line the change is about, in E.164 format.
     */
    phone_number?: string;

    /**
     * The team member the event is about.
     */
    team_member?: Data.TeamMember;

    /**
     * API tokens revoked when an environment was deleted.
     */
    tokens_revoked?: number;

    /**
     * The webhook subscription that changed.
     */
    webhook_subscription?: Data.WebhookSubscription;
  }

  export namespace Data {
    /**
     * Who made the change. `team_member` carries the member's id, name and email;
     * other types carry no identity. `system` is a change made by Linq, matching
     * "System" on your Activity page. `unknown` means the actor could not be
     * identified.
     */
    export interface Actor {
      type: 'team_member' | 'api' | 'system' | 'unknown';

      /**
       * Team member's user ID. Only for `team_member`.
       */
      id?: string;

      /**
       * Team member's email. Only for `team_member`.
       */
      email?: string;

      /**
       * Team member's name. Only for `team_member`.
       */
      name?: string;
    }

    /**
     * The API token that changed.
     */
    export interface APIToken {
      id: string;

      /**
       * When the token expires; null if it never does.
       */
      expires_at: string | null;

      /**
       * The token's visible prefix.
       */
      token_prefix: string;

      /**
       * Absent when the token has no name.
       */
      name?: string;
    }

    /**
     * The transition an update event describes: `from` is the value before and `to`
     * the value after. Present only on update events (`*.updated`, `*.renamed`,
     * `*_changed`, `api_token.expiry_scheduled`, `environment.line_moved`,
     * `webhook_subscription.routing_headers_*`); created, deleted, enabled, disabled,
     * expired and activated events never carry it. `null` means none: `to: null` means
     * cleared and `from: null` means first set. The value type depends on the event
     * and is given in each event's description. `contact_card.updated` uses
     * `first_name`, `last_name` and `image_url` instead of `from` and `to`, each
     * present only when that field changed.
     */
    export interface Change {
      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      first_name?: Change.FirstName;

      /**
       * The value before the change; null when there was none.
       */
      from?: unknown;

      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      image_url?: Change.ImageURL;

      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      last_name?: Change.LastName;

      /**
       * The value after the change; null when it was cleared.
       */
      to?: unknown;
    }

    export namespace Change {
      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      export interface FirstName {
        /**
         * The value before the change; null when the card had none.
         */
        from: string | null;

        /**
         * The value after the change; null when it was removed.
         */
        to: string | null;
      }

      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      export interface ImageURL {
        /**
         * The value before the change; null when the card had none.
         */
        from: string | null;

        /**
         * The value after the change; null when it was removed.
         */
        to: string | null;
      }

      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      export interface LastName {
        /**
         * The value before the change; null when the card had none.
         */
        from: string | null;

        /**
         * The value after the change; null when it was removed.
         */
        to: string | null;
      }
    }

    /**
     * The contact card that changed.
     */
    export interface ContactCard {
      id: string;

      first_name: string;

      /**
       * Null when the card has no photo.
       */
      image_url: string | null;

      /**
       * Null when the card has no last name.
       */
      last_name: string | null;
    }

    /**
     * An environment, identified by name. Production is
     * `{"name": "Production", "type": "environment"}`; a named environment you created
     * (e.g. "Staging") looks the same shape, just with its own name.
     */
    export interface Environment {
      name: string;

      type: 'environment';
    }

    /**
     * The team member the event is about.
     */
    export interface TeamMember {
      /**
       * The team member's user ID.
       */
      id: string;

      /**
       * Absent when the member has no name.
       */
      name?: string;

      /**
       * Role the member joined with. Only on `team_member.added`.
       */
      role?: 'admin' | 'manager' | 'member';
    }

    /**
     * The webhook subscription that changed.
     */
    export interface WebhookSubscription {
      id: string;

      /**
       * Event types it listens for. Only on `webhook_subscription.created`.
       */
      events?: Array<string>;

      /**
       * Sent without credentials, query string or fragment.
       */
      target_url?: string;
    }
  }
}

/**
 * Webhook payload for account events. One event type per kind of account change.
 * `event_id` is the same on every retry and on every subscription the event is
 * delivered to; use it to deduplicate. `created_at` is when the webhook was
 * created and `data.occurred_at` when the change happened. Events are not
 * guaranteed to arrive in order. Delivery is best-effort: if a delivery still
 * fails after retries, the change remains on your Activity page. Changes to
 * webhook subscriptions are account events too, so a subscription to
 * `webhook_subscription.*` events receives an event about the subscription that
 * was just created or edited.
 */
export interface WebhookSubscriptionTargetURLChangedWebhookEvent {
  /**
   * API version for the webhook payload format
   */
  api_version: string;

  /**
   * When the event was created
   */
  created_at: string;

  /**
   * A change on your account, the same change shown on your Activity page. Every
   * event carries `summary`, `occurred_at`, `actor` and `origin`. The object fields
   * (`api_token`, `webhook_subscription`, `environment`, `contact_card`,
   * `phone_number`, `team_member`) identify what changed; on update events `change`
   * describes the transition. Created and deleted events carry only the object that
   * was created or deleted. Fields are absent when they don't apply; `null` appears
   * only inside `change`.
   */
  data: WebhookSubscriptionTargetURLChangedWebhookEvent.Data;

  /**
   * Unique identifier for this event (for deduplication)
   */
  event_id: string;

  event_type:
    | 'zero_day_retention.updated'
    | 'phone_number.forwarding_updated'
    | 'environment.line_moved'
    | 'contact_card.created'
    | 'contact_card.updated'
    | 'contact_card.deleted'
    | 'api_token.created'
    | 'api_token.renamed'
    | 'api_token.expiry_scheduled'
    | 'api_token.expired'
    | 'api_token.activated'
    | 'api_token.deleted'
    | 'environment.created'
    | 'environment.renamed'
    | 'environment.deleted'
    | 'webhook_subscription.created'
    | 'webhook_subscription.deleted'
    | 'webhook_subscription.target_url_changed'
    | 'webhook_subscription.enabled'
    | 'webhook_subscription.disabled'
    | 'webhook_subscription.events.updated'
    | 'webhook_subscription.phone_numbers.updated'
    | 'webhook_subscription.routing_headers_set'
    | 'webhook_subscription.routing_headers_cleared'
    | 'team_member.added'
    | 'team_member.signed_in'
    | 'team_member.signed_out'
    | 'message.sent'
    | 'message.received'
    | 'message.read'
    | 'message.delivered'
    | 'message.failed'
    | 'message.edited'
    | 'reaction.added'
    | 'reaction.removed'
    | 'poll.received'
    | 'poll.failed'
    | 'poll.sent'
    | 'poll.delivered'
    | 'poll.read'
    | 'poll.updated'
    | 'poll.vote.added'
    | 'poll.vote.removed'
    | 'poll.reaction.added'
    | 'participant.added'
    | 'participant.removed'
    | 'chat.created'
    | 'chat.group_name_updated'
    | 'chat.group_icon_updated'
    | 'chat.group_name_update_failed'
    | 'chat.group_icon_update_failed'
    | 'chat.background_updated'
    | 'chat.background_update_failed'
    | 'chat.typing_indicator.started'
    | 'chat.typing_indicator.stopped'
    | 'phone_number.status_updated'
    | 'phone_number.assigned'
    | 'phone_number.released'
    | 'phone_number.line_type_updated'
    | 'contact_card.received'
    | 'location.sharing.started'
    | 'location.sharing.stopped'
    | 'payment.succeeded'
    | 'payment.canceled'
    | 'payment.expired'
    | 'payment.declined'
    | 'payment.authorized'
    | 'connection.created'
    | 'connection.revoked';

  /**
   * Partner identifier. Present on all webhooks for cross-referencing.
   */
  partner_id: string;

  /**
   * Trace ID for debugging and correlation across systems.
   */
  trace_id: string;

  /**
   * Date-based webhook payload version. Determined by the `?version=` query
   * parameter in your webhook subscription URL. If no version parameter is
   * specified, defaults based on subscription creation date.
   */
  webhook_version: string;
}

export namespace WebhookSubscriptionTargetURLChangedWebhookEvent {
  /**
   * A change on your account, the same change shown on your Activity page. Every
   * event carries `summary`, `occurred_at`, `actor` and `origin`. The object fields
   * (`api_token`, `webhook_subscription`, `environment`, `contact_card`,
   * `phone_number`, `team_member`) identify what changed; on update events `change`
   * describes the transition. Created and deleted events carry only the object that
   * was created or deleted. Fields are absent when they don't apply; `null` appears
   * only inside `change`.
   */
  export interface Data {
    /**
     * Who made the change. `team_member` carries the member's id, name and email;
     * other types carry no identity. `system` is a change made by Linq, matching
     * "System" on your Activity page. `unknown` means the actor could not be
     * identified.
     */
    actor: Data.Actor;

    /**
     * When the change happened.
     */
    occurred_at: string;

    /**
     * Where the change was made.
     */
    origin: 'dashboard' | 'api' | 'linq';

    /**
     * Human-readable label, identical to the Activity page. For display only; the
     * wording may change without a new webhook version.
     */
    summary: string;

    /**
     * The API token that changed.
     */
    api_token?: Data.APIToken;

    /**
     * The transition an update event describes: `from` is the value before and `to`
     * the value after. Present only on update events (`*.updated`, `*.renamed`,
     * `*_changed`, `api_token.expiry_scheduled`, `environment.line_moved`,
     * `webhook_subscription.routing_headers_*`); created, deleted, enabled, disabled,
     * expired and activated events never carry it. `null` means none: `to: null` means
     * cleared and `from: null` means first set. The value type depends on the event
     * and is given in each event's description. `contact_card.updated` uses
     * `first_name`, `last_name` and `image_url` instead of `from` and `to`, each
     * present only when that field changed.
     */
    change?: Data.Change;

    /**
     * The contact card that changed.
     */
    contact_card?: Data.ContactCard;

    /**
     * An environment, identified by name. Production is
     * `{"name": "Production", "type": "environment"}`; a named environment you created
     * (e.g. "Staging") looks the same shape, just with its own name.
     */
    environment?: Data.Environment;

    /**
     * Lines moved to Production when an environment was deleted.
     */
    lines_moved_to_production?: number;

    /**
     * How the team member signed in. `code` is a one-time code sent by email or text.
     * Only on `team_member.signed_in`.
     */
    method?: 'code' | 'sso' | 'google' | 'apple' | 'linkedin';

    /**
     * The line the change is about, in E.164 format.
     */
    phone_number?: string;

    /**
     * The team member the event is about.
     */
    team_member?: Data.TeamMember;

    /**
     * API tokens revoked when an environment was deleted.
     */
    tokens_revoked?: number;

    /**
     * The webhook subscription that changed.
     */
    webhook_subscription?: Data.WebhookSubscription;
  }

  export namespace Data {
    /**
     * Who made the change. `team_member` carries the member's id, name and email;
     * other types carry no identity. `system` is a change made by Linq, matching
     * "System" on your Activity page. `unknown` means the actor could not be
     * identified.
     */
    export interface Actor {
      type: 'team_member' | 'api' | 'system' | 'unknown';

      /**
       * Team member's user ID. Only for `team_member`.
       */
      id?: string;

      /**
       * Team member's email. Only for `team_member`.
       */
      email?: string;

      /**
       * Team member's name. Only for `team_member`.
       */
      name?: string;
    }

    /**
     * The API token that changed.
     */
    export interface APIToken {
      id: string;

      /**
       * When the token expires; null if it never does.
       */
      expires_at: string | null;

      /**
       * The token's visible prefix.
       */
      token_prefix: string;

      /**
       * Absent when the token has no name.
       */
      name?: string;
    }

    /**
     * The transition an update event describes: `from` is the value before and `to`
     * the value after. Present only on update events (`*.updated`, `*.renamed`,
     * `*_changed`, `api_token.expiry_scheduled`, `environment.line_moved`,
     * `webhook_subscription.routing_headers_*`); created, deleted, enabled, disabled,
     * expired and activated events never carry it. `null` means none: `to: null` means
     * cleared and `from: null` means first set. The value type depends on the event
     * and is given in each event's description. `contact_card.updated` uses
     * `first_name`, `last_name` and `image_url` instead of `from` and `to`, each
     * present only when that field changed.
     */
    export interface Change {
      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      first_name?: Change.FirstName;

      /**
       * The value before the change; null when there was none.
       */
      from?: unknown;

      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      image_url?: Change.ImageURL;

      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      last_name?: Change.LastName;

      /**
       * The value after the change; null when it was cleared.
       */
      to?: unknown;
    }

    export namespace Change {
      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      export interface FirstName {
        /**
         * The value before the change; null when the card had none.
         */
        from: string | null;

        /**
         * The value after the change; null when it was removed.
         */
        to: string | null;
      }

      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      export interface ImageURL {
        /**
         * The value before the change; null when the card had none.
         */
        from: string | null;

        /**
         * The value after the change; null when it was removed.
         */
        to: string | null;
      }

      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      export interface LastName {
        /**
         * The value before the change; null when the card had none.
         */
        from: string | null;

        /**
         * The value after the change; null when it was removed.
         */
        to: string | null;
      }
    }

    /**
     * The contact card that changed.
     */
    export interface ContactCard {
      id: string;

      first_name: string;

      /**
       * Null when the card has no photo.
       */
      image_url: string | null;

      /**
       * Null when the card has no last name.
       */
      last_name: string | null;
    }

    /**
     * An environment, identified by name. Production is
     * `{"name": "Production", "type": "environment"}`; a named environment you created
     * (e.g. "Staging") looks the same shape, just with its own name.
     */
    export interface Environment {
      name: string;

      type: 'environment';
    }

    /**
     * The team member the event is about.
     */
    export interface TeamMember {
      /**
       * The team member's user ID.
       */
      id: string;

      /**
       * Absent when the member has no name.
       */
      name?: string;

      /**
       * Role the member joined with. Only on `team_member.added`.
       */
      role?: 'admin' | 'manager' | 'member';
    }

    /**
     * The webhook subscription that changed.
     */
    export interface WebhookSubscription {
      id: string;

      /**
       * Event types it listens for. Only on `webhook_subscription.created`.
       */
      events?: Array<string>;

      /**
       * Sent without credentials, query string or fragment.
       */
      target_url?: string;
    }
  }
}

/**
 * Webhook payload for account events. One event type per kind of account change.
 * `event_id` is the same on every retry and on every subscription the event is
 * delivered to; use it to deduplicate. `created_at` is when the webhook was
 * created and `data.occurred_at` when the change happened. Events are not
 * guaranteed to arrive in order. Delivery is best-effort: if a delivery still
 * fails after retries, the change remains on your Activity page. Changes to
 * webhook subscriptions are account events too, so a subscription to
 * `webhook_subscription.*` events receives an event about the subscription that
 * was just created or edited.
 */
export interface WebhookSubscriptionEnabledWebhookEvent {
  /**
   * API version for the webhook payload format
   */
  api_version: string;

  /**
   * When the event was created
   */
  created_at: string;

  /**
   * A change on your account, the same change shown on your Activity page. Every
   * event carries `summary`, `occurred_at`, `actor` and `origin`. The object fields
   * (`api_token`, `webhook_subscription`, `environment`, `contact_card`,
   * `phone_number`, `team_member`) identify what changed; on update events `change`
   * describes the transition. Created and deleted events carry only the object that
   * was created or deleted. Fields are absent when they don't apply; `null` appears
   * only inside `change`.
   */
  data: WebhookSubscriptionEnabledWebhookEvent.Data;

  /**
   * Unique identifier for this event (for deduplication)
   */
  event_id: string;

  event_type:
    | 'zero_day_retention.updated'
    | 'phone_number.forwarding_updated'
    | 'environment.line_moved'
    | 'contact_card.created'
    | 'contact_card.updated'
    | 'contact_card.deleted'
    | 'api_token.created'
    | 'api_token.renamed'
    | 'api_token.expiry_scheduled'
    | 'api_token.expired'
    | 'api_token.activated'
    | 'api_token.deleted'
    | 'environment.created'
    | 'environment.renamed'
    | 'environment.deleted'
    | 'webhook_subscription.created'
    | 'webhook_subscription.deleted'
    | 'webhook_subscription.target_url_changed'
    | 'webhook_subscription.enabled'
    | 'webhook_subscription.disabled'
    | 'webhook_subscription.events.updated'
    | 'webhook_subscription.phone_numbers.updated'
    | 'webhook_subscription.routing_headers_set'
    | 'webhook_subscription.routing_headers_cleared'
    | 'team_member.added'
    | 'team_member.signed_in'
    | 'team_member.signed_out'
    | 'message.sent'
    | 'message.received'
    | 'message.read'
    | 'message.delivered'
    | 'message.failed'
    | 'message.edited'
    | 'reaction.added'
    | 'reaction.removed'
    | 'poll.received'
    | 'poll.failed'
    | 'poll.sent'
    | 'poll.delivered'
    | 'poll.read'
    | 'poll.updated'
    | 'poll.vote.added'
    | 'poll.vote.removed'
    | 'poll.reaction.added'
    | 'participant.added'
    | 'participant.removed'
    | 'chat.created'
    | 'chat.group_name_updated'
    | 'chat.group_icon_updated'
    | 'chat.group_name_update_failed'
    | 'chat.group_icon_update_failed'
    | 'chat.background_updated'
    | 'chat.background_update_failed'
    | 'chat.typing_indicator.started'
    | 'chat.typing_indicator.stopped'
    | 'phone_number.status_updated'
    | 'phone_number.assigned'
    | 'phone_number.released'
    | 'phone_number.line_type_updated'
    | 'contact_card.received'
    | 'location.sharing.started'
    | 'location.sharing.stopped'
    | 'payment.succeeded'
    | 'payment.canceled'
    | 'payment.expired'
    | 'payment.declined'
    | 'payment.authorized'
    | 'connection.created'
    | 'connection.revoked';

  /**
   * Partner identifier. Present on all webhooks for cross-referencing.
   */
  partner_id: string;

  /**
   * Trace ID for debugging and correlation across systems.
   */
  trace_id: string;

  /**
   * Date-based webhook payload version. Determined by the `?version=` query
   * parameter in your webhook subscription URL. If no version parameter is
   * specified, defaults based on subscription creation date.
   */
  webhook_version: string;
}

export namespace WebhookSubscriptionEnabledWebhookEvent {
  /**
   * A change on your account, the same change shown on your Activity page. Every
   * event carries `summary`, `occurred_at`, `actor` and `origin`. The object fields
   * (`api_token`, `webhook_subscription`, `environment`, `contact_card`,
   * `phone_number`, `team_member`) identify what changed; on update events `change`
   * describes the transition. Created and deleted events carry only the object that
   * was created or deleted. Fields are absent when they don't apply; `null` appears
   * only inside `change`.
   */
  export interface Data {
    /**
     * Who made the change. `team_member` carries the member's id, name and email;
     * other types carry no identity. `system` is a change made by Linq, matching
     * "System" on your Activity page. `unknown` means the actor could not be
     * identified.
     */
    actor: Data.Actor;

    /**
     * When the change happened.
     */
    occurred_at: string;

    /**
     * Where the change was made.
     */
    origin: 'dashboard' | 'api' | 'linq';

    /**
     * Human-readable label, identical to the Activity page. For display only; the
     * wording may change without a new webhook version.
     */
    summary: string;

    /**
     * The API token that changed.
     */
    api_token?: Data.APIToken;

    /**
     * The transition an update event describes: `from` is the value before and `to`
     * the value after. Present only on update events (`*.updated`, `*.renamed`,
     * `*_changed`, `api_token.expiry_scheduled`, `environment.line_moved`,
     * `webhook_subscription.routing_headers_*`); created, deleted, enabled, disabled,
     * expired and activated events never carry it. `null` means none: `to: null` means
     * cleared and `from: null` means first set. The value type depends on the event
     * and is given in each event's description. `contact_card.updated` uses
     * `first_name`, `last_name` and `image_url` instead of `from` and `to`, each
     * present only when that field changed.
     */
    change?: Data.Change;

    /**
     * The contact card that changed.
     */
    contact_card?: Data.ContactCard;

    /**
     * An environment, identified by name. Production is
     * `{"name": "Production", "type": "environment"}`; a named environment you created
     * (e.g. "Staging") looks the same shape, just with its own name.
     */
    environment?: Data.Environment;

    /**
     * Lines moved to Production when an environment was deleted.
     */
    lines_moved_to_production?: number;

    /**
     * How the team member signed in. `code` is a one-time code sent by email or text.
     * Only on `team_member.signed_in`.
     */
    method?: 'code' | 'sso' | 'google' | 'apple' | 'linkedin';

    /**
     * The line the change is about, in E.164 format.
     */
    phone_number?: string;

    /**
     * The team member the event is about.
     */
    team_member?: Data.TeamMember;

    /**
     * API tokens revoked when an environment was deleted.
     */
    tokens_revoked?: number;

    /**
     * The webhook subscription that changed.
     */
    webhook_subscription?: Data.WebhookSubscription;
  }

  export namespace Data {
    /**
     * Who made the change. `team_member` carries the member's id, name and email;
     * other types carry no identity. `system` is a change made by Linq, matching
     * "System" on your Activity page. `unknown` means the actor could not be
     * identified.
     */
    export interface Actor {
      type: 'team_member' | 'api' | 'system' | 'unknown';

      /**
       * Team member's user ID. Only for `team_member`.
       */
      id?: string;

      /**
       * Team member's email. Only for `team_member`.
       */
      email?: string;

      /**
       * Team member's name. Only for `team_member`.
       */
      name?: string;
    }

    /**
     * The API token that changed.
     */
    export interface APIToken {
      id: string;

      /**
       * When the token expires; null if it never does.
       */
      expires_at: string | null;

      /**
       * The token's visible prefix.
       */
      token_prefix: string;

      /**
       * Absent when the token has no name.
       */
      name?: string;
    }

    /**
     * The transition an update event describes: `from` is the value before and `to`
     * the value after. Present only on update events (`*.updated`, `*.renamed`,
     * `*_changed`, `api_token.expiry_scheduled`, `environment.line_moved`,
     * `webhook_subscription.routing_headers_*`); created, deleted, enabled, disabled,
     * expired and activated events never carry it. `null` means none: `to: null` means
     * cleared and `from: null` means first set. The value type depends on the event
     * and is given in each event's description. `contact_card.updated` uses
     * `first_name`, `last_name` and `image_url` instead of `from` and `to`, each
     * present only when that field changed.
     */
    export interface Change {
      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      first_name?: Change.FirstName;

      /**
       * The value before the change; null when there was none.
       */
      from?: unknown;

      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      image_url?: Change.ImageURL;

      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      last_name?: Change.LastName;

      /**
       * The value after the change; null when it was cleared.
       */
      to?: unknown;
    }

    export namespace Change {
      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      export interface FirstName {
        /**
         * The value before the change; null when the card had none.
         */
        from: string | null;

        /**
         * The value after the change; null when it was removed.
         */
        to: string | null;
      }

      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      export interface ImageURL {
        /**
         * The value before the change; null when the card had none.
         */
        from: string | null;

        /**
         * The value after the change; null when it was removed.
         */
        to: string | null;
      }

      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      export interface LastName {
        /**
         * The value before the change; null when the card had none.
         */
        from: string | null;

        /**
         * The value after the change; null when it was removed.
         */
        to: string | null;
      }
    }

    /**
     * The contact card that changed.
     */
    export interface ContactCard {
      id: string;

      first_name: string;

      /**
       * Null when the card has no photo.
       */
      image_url: string | null;

      /**
       * Null when the card has no last name.
       */
      last_name: string | null;
    }

    /**
     * An environment, identified by name. Production is
     * `{"name": "Production", "type": "environment"}`; a named environment you created
     * (e.g. "Staging") looks the same shape, just with its own name.
     */
    export interface Environment {
      name: string;

      type: 'environment';
    }

    /**
     * The team member the event is about.
     */
    export interface TeamMember {
      /**
       * The team member's user ID.
       */
      id: string;

      /**
       * Absent when the member has no name.
       */
      name?: string;

      /**
       * Role the member joined with. Only on `team_member.added`.
       */
      role?: 'admin' | 'manager' | 'member';
    }

    /**
     * The webhook subscription that changed.
     */
    export interface WebhookSubscription {
      id: string;

      /**
       * Event types it listens for. Only on `webhook_subscription.created`.
       */
      events?: Array<string>;

      /**
       * Sent without credentials, query string or fragment.
       */
      target_url?: string;
    }
  }
}

/**
 * Webhook payload for account events. One event type per kind of account change.
 * `event_id` is the same on every retry and on every subscription the event is
 * delivered to; use it to deduplicate. `created_at` is when the webhook was
 * created and `data.occurred_at` when the change happened. Events are not
 * guaranteed to arrive in order. Delivery is best-effort: if a delivery still
 * fails after retries, the change remains on your Activity page. Changes to
 * webhook subscriptions are account events too, so a subscription to
 * `webhook_subscription.*` events receives an event about the subscription that
 * was just created or edited.
 */
export interface WebhookSubscriptionDisabledWebhookEvent {
  /**
   * API version for the webhook payload format
   */
  api_version: string;

  /**
   * When the event was created
   */
  created_at: string;

  /**
   * A change on your account, the same change shown on your Activity page. Every
   * event carries `summary`, `occurred_at`, `actor` and `origin`. The object fields
   * (`api_token`, `webhook_subscription`, `environment`, `contact_card`,
   * `phone_number`, `team_member`) identify what changed; on update events `change`
   * describes the transition. Created and deleted events carry only the object that
   * was created or deleted. Fields are absent when they don't apply; `null` appears
   * only inside `change`.
   */
  data: WebhookSubscriptionDisabledWebhookEvent.Data;

  /**
   * Unique identifier for this event (for deduplication)
   */
  event_id: string;

  event_type:
    | 'zero_day_retention.updated'
    | 'phone_number.forwarding_updated'
    | 'environment.line_moved'
    | 'contact_card.created'
    | 'contact_card.updated'
    | 'contact_card.deleted'
    | 'api_token.created'
    | 'api_token.renamed'
    | 'api_token.expiry_scheduled'
    | 'api_token.expired'
    | 'api_token.activated'
    | 'api_token.deleted'
    | 'environment.created'
    | 'environment.renamed'
    | 'environment.deleted'
    | 'webhook_subscription.created'
    | 'webhook_subscription.deleted'
    | 'webhook_subscription.target_url_changed'
    | 'webhook_subscription.enabled'
    | 'webhook_subscription.disabled'
    | 'webhook_subscription.events.updated'
    | 'webhook_subscription.phone_numbers.updated'
    | 'webhook_subscription.routing_headers_set'
    | 'webhook_subscription.routing_headers_cleared'
    | 'team_member.added'
    | 'team_member.signed_in'
    | 'team_member.signed_out'
    | 'message.sent'
    | 'message.received'
    | 'message.read'
    | 'message.delivered'
    | 'message.failed'
    | 'message.edited'
    | 'reaction.added'
    | 'reaction.removed'
    | 'poll.received'
    | 'poll.failed'
    | 'poll.sent'
    | 'poll.delivered'
    | 'poll.read'
    | 'poll.updated'
    | 'poll.vote.added'
    | 'poll.vote.removed'
    | 'poll.reaction.added'
    | 'participant.added'
    | 'participant.removed'
    | 'chat.created'
    | 'chat.group_name_updated'
    | 'chat.group_icon_updated'
    | 'chat.group_name_update_failed'
    | 'chat.group_icon_update_failed'
    | 'chat.background_updated'
    | 'chat.background_update_failed'
    | 'chat.typing_indicator.started'
    | 'chat.typing_indicator.stopped'
    | 'phone_number.status_updated'
    | 'phone_number.assigned'
    | 'phone_number.released'
    | 'phone_number.line_type_updated'
    | 'contact_card.received'
    | 'location.sharing.started'
    | 'location.sharing.stopped'
    | 'payment.succeeded'
    | 'payment.canceled'
    | 'payment.expired'
    | 'payment.declined'
    | 'payment.authorized'
    | 'connection.created'
    | 'connection.revoked';

  /**
   * Partner identifier. Present on all webhooks for cross-referencing.
   */
  partner_id: string;

  /**
   * Trace ID for debugging and correlation across systems.
   */
  trace_id: string;

  /**
   * Date-based webhook payload version. Determined by the `?version=` query
   * parameter in your webhook subscription URL. If no version parameter is
   * specified, defaults based on subscription creation date.
   */
  webhook_version: string;
}

export namespace WebhookSubscriptionDisabledWebhookEvent {
  /**
   * A change on your account, the same change shown on your Activity page. Every
   * event carries `summary`, `occurred_at`, `actor` and `origin`. The object fields
   * (`api_token`, `webhook_subscription`, `environment`, `contact_card`,
   * `phone_number`, `team_member`) identify what changed; on update events `change`
   * describes the transition. Created and deleted events carry only the object that
   * was created or deleted. Fields are absent when they don't apply; `null` appears
   * only inside `change`.
   */
  export interface Data {
    /**
     * Who made the change. `team_member` carries the member's id, name and email;
     * other types carry no identity. `system` is a change made by Linq, matching
     * "System" on your Activity page. `unknown` means the actor could not be
     * identified.
     */
    actor: Data.Actor;

    /**
     * When the change happened.
     */
    occurred_at: string;

    /**
     * Where the change was made.
     */
    origin: 'dashboard' | 'api' | 'linq';

    /**
     * Human-readable label, identical to the Activity page. For display only; the
     * wording may change without a new webhook version.
     */
    summary: string;

    /**
     * The API token that changed.
     */
    api_token?: Data.APIToken;

    /**
     * The transition an update event describes: `from` is the value before and `to`
     * the value after. Present only on update events (`*.updated`, `*.renamed`,
     * `*_changed`, `api_token.expiry_scheduled`, `environment.line_moved`,
     * `webhook_subscription.routing_headers_*`); created, deleted, enabled, disabled,
     * expired and activated events never carry it. `null` means none: `to: null` means
     * cleared and `from: null` means first set. The value type depends on the event
     * and is given in each event's description. `contact_card.updated` uses
     * `first_name`, `last_name` and `image_url` instead of `from` and `to`, each
     * present only when that field changed.
     */
    change?: Data.Change;

    /**
     * The contact card that changed.
     */
    contact_card?: Data.ContactCard;

    /**
     * An environment, identified by name. Production is
     * `{"name": "Production", "type": "environment"}`; a named environment you created
     * (e.g. "Staging") looks the same shape, just with its own name.
     */
    environment?: Data.Environment;

    /**
     * Lines moved to Production when an environment was deleted.
     */
    lines_moved_to_production?: number;

    /**
     * How the team member signed in. `code` is a one-time code sent by email or text.
     * Only on `team_member.signed_in`.
     */
    method?: 'code' | 'sso' | 'google' | 'apple' | 'linkedin';

    /**
     * The line the change is about, in E.164 format.
     */
    phone_number?: string;

    /**
     * The team member the event is about.
     */
    team_member?: Data.TeamMember;

    /**
     * API tokens revoked when an environment was deleted.
     */
    tokens_revoked?: number;

    /**
     * The webhook subscription that changed.
     */
    webhook_subscription?: Data.WebhookSubscription;
  }

  export namespace Data {
    /**
     * Who made the change. `team_member` carries the member's id, name and email;
     * other types carry no identity. `system` is a change made by Linq, matching
     * "System" on your Activity page. `unknown` means the actor could not be
     * identified.
     */
    export interface Actor {
      type: 'team_member' | 'api' | 'system' | 'unknown';

      /**
       * Team member's user ID. Only for `team_member`.
       */
      id?: string;

      /**
       * Team member's email. Only for `team_member`.
       */
      email?: string;

      /**
       * Team member's name. Only for `team_member`.
       */
      name?: string;
    }

    /**
     * The API token that changed.
     */
    export interface APIToken {
      id: string;

      /**
       * When the token expires; null if it never does.
       */
      expires_at: string | null;

      /**
       * The token's visible prefix.
       */
      token_prefix: string;

      /**
       * Absent when the token has no name.
       */
      name?: string;
    }

    /**
     * The transition an update event describes: `from` is the value before and `to`
     * the value after. Present only on update events (`*.updated`, `*.renamed`,
     * `*_changed`, `api_token.expiry_scheduled`, `environment.line_moved`,
     * `webhook_subscription.routing_headers_*`); created, deleted, enabled, disabled,
     * expired and activated events never carry it. `null` means none: `to: null` means
     * cleared and `from: null` means first set. The value type depends on the event
     * and is given in each event's description. `contact_card.updated` uses
     * `first_name`, `last_name` and `image_url` instead of `from` and `to`, each
     * present only when that field changed.
     */
    export interface Change {
      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      first_name?: Change.FirstName;

      /**
       * The value before the change; null when there was none.
       */
      from?: unknown;

      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      image_url?: Change.ImageURL;

      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      last_name?: Change.LastName;

      /**
       * The value after the change; null when it was cleared.
       */
      to?: unknown;
    }

    export namespace Change {
      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      export interface FirstName {
        /**
         * The value before the change; null when the card had none.
         */
        from: string | null;

        /**
         * The value after the change; null when it was removed.
         */
        to: string | null;
      }

      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      export interface ImageURL {
        /**
         * The value before the change; null when the card had none.
         */
        from: string | null;

        /**
         * The value after the change; null when it was removed.
         */
        to: string | null;
      }

      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      export interface LastName {
        /**
         * The value before the change; null when the card had none.
         */
        from: string | null;

        /**
         * The value after the change; null when it was removed.
         */
        to: string | null;
      }
    }

    /**
     * The contact card that changed.
     */
    export interface ContactCard {
      id: string;

      first_name: string;

      /**
       * Null when the card has no photo.
       */
      image_url: string | null;

      /**
       * Null when the card has no last name.
       */
      last_name: string | null;
    }

    /**
     * An environment, identified by name. Production is
     * `{"name": "Production", "type": "environment"}`; a named environment you created
     * (e.g. "Staging") looks the same shape, just with its own name.
     */
    export interface Environment {
      name: string;

      type: 'environment';
    }

    /**
     * The team member the event is about.
     */
    export interface TeamMember {
      /**
       * The team member's user ID.
       */
      id: string;

      /**
       * Absent when the member has no name.
       */
      name?: string;

      /**
       * Role the member joined with. Only on `team_member.added`.
       */
      role?: 'admin' | 'manager' | 'member';
    }

    /**
     * The webhook subscription that changed.
     */
    export interface WebhookSubscription {
      id: string;

      /**
       * Event types it listens for. Only on `webhook_subscription.created`.
       */
      events?: Array<string>;

      /**
       * Sent without credentials, query string or fragment.
       */
      target_url?: string;
    }
  }
}

/**
 * Webhook payload for account events. One event type per kind of account change.
 * `event_id` is the same on every retry and on every subscription the event is
 * delivered to; use it to deduplicate. `created_at` is when the webhook was
 * created and `data.occurred_at` when the change happened. Events are not
 * guaranteed to arrive in order. Delivery is best-effort: if a delivery still
 * fails after retries, the change remains on your Activity page. Changes to
 * webhook subscriptions are account events too, so a subscription to
 * `webhook_subscription.*` events receives an event about the subscription that
 * was just created or edited.
 */
export interface WebhookSubscriptionEventsUpdatedWebhookEvent {
  /**
   * API version for the webhook payload format
   */
  api_version: string;

  /**
   * When the event was created
   */
  created_at: string;

  /**
   * A change on your account, the same change shown on your Activity page. Every
   * event carries `summary`, `occurred_at`, `actor` and `origin`. The object fields
   * (`api_token`, `webhook_subscription`, `environment`, `contact_card`,
   * `phone_number`, `team_member`) identify what changed; on update events `change`
   * describes the transition. Created and deleted events carry only the object that
   * was created or deleted. Fields are absent when they don't apply; `null` appears
   * only inside `change`.
   */
  data: WebhookSubscriptionEventsUpdatedWebhookEvent.Data;

  /**
   * Unique identifier for this event (for deduplication)
   */
  event_id: string;

  event_type:
    | 'zero_day_retention.updated'
    | 'phone_number.forwarding_updated'
    | 'environment.line_moved'
    | 'contact_card.created'
    | 'contact_card.updated'
    | 'contact_card.deleted'
    | 'api_token.created'
    | 'api_token.renamed'
    | 'api_token.expiry_scheduled'
    | 'api_token.expired'
    | 'api_token.activated'
    | 'api_token.deleted'
    | 'environment.created'
    | 'environment.renamed'
    | 'environment.deleted'
    | 'webhook_subscription.created'
    | 'webhook_subscription.deleted'
    | 'webhook_subscription.target_url_changed'
    | 'webhook_subscription.enabled'
    | 'webhook_subscription.disabled'
    | 'webhook_subscription.events.updated'
    | 'webhook_subscription.phone_numbers.updated'
    | 'webhook_subscription.routing_headers_set'
    | 'webhook_subscription.routing_headers_cleared'
    | 'team_member.added'
    | 'team_member.signed_in'
    | 'team_member.signed_out'
    | 'message.sent'
    | 'message.received'
    | 'message.read'
    | 'message.delivered'
    | 'message.failed'
    | 'message.edited'
    | 'reaction.added'
    | 'reaction.removed'
    | 'poll.received'
    | 'poll.failed'
    | 'poll.sent'
    | 'poll.delivered'
    | 'poll.read'
    | 'poll.updated'
    | 'poll.vote.added'
    | 'poll.vote.removed'
    | 'poll.reaction.added'
    | 'participant.added'
    | 'participant.removed'
    | 'chat.created'
    | 'chat.group_name_updated'
    | 'chat.group_icon_updated'
    | 'chat.group_name_update_failed'
    | 'chat.group_icon_update_failed'
    | 'chat.background_updated'
    | 'chat.background_update_failed'
    | 'chat.typing_indicator.started'
    | 'chat.typing_indicator.stopped'
    | 'phone_number.status_updated'
    | 'phone_number.assigned'
    | 'phone_number.released'
    | 'phone_number.line_type_updated'
    | 'contact_card.received'
    | 'location.sharing.started'
    | 'location.sharing.stopped'
    | 'payment.succeeded'
    | 'payment.canceled'
    | 'payment.expired'
    | 'payment.declined'
    | 'payment.authorized'
    | 'connection.created'
    | 'connection.revoked';

  /**
   * Partner identifier. Present on all webhooks for cross-referencing.
   */
  partner_id: string;

  /**
   * Trace ID for debugging and correlation across systems.
   */
  trace_id: string;

  /**
   * Date-based webhook payload version. Determined by the `?version=` query
   * parameter in your webhook subscription URL. If no version parameter is
   * specified, defaults based on subscription creation date.
   */
  webhook_version: string;
}

export namespace WebhookSubscriptionEventsUpdatedWebhookEvent {
  /**
   * A change on your account, the same change shown on your Activity page. Every
   * event carries `summary`, `occurred_at`, `actor` and `origin`. The object fields
   * (`api_token`, `webhook_subscription`, `environment`, `contact_card`,
   * `phone_number`, `team_member`) identify what changed; on update events `change`
   * describes the transition. Created and deleted events carry only the object that
   * was created or deleted. Fields are absent when they don't apply; `null` appears
   * only inside `change`.
   */
  export interface Data {
    /**
     * Who made the change. `team_member` carries the member's id, name and email;
     * other types carry no identity. `system` is a change made by Linq, matching
     * "System" on your Activity page. `unknown` means the actor could not be
     * identified.
     */
    actor: Data.Actor;

    /**
     * When the change happened.
     */
    occurred_at: string;

    /**
     * Where the change was made.
     */
    origin: 'dashboard' | 'api' | 'linq';

    /**
     * Human-readable label, identical to the Activity page. For display only; the
     * wording may change without a new webhook version.
     */
    summary: string;

    /**
     * The API token that changed.
     */
    api_token?: Data.APIToken;

    /**
     * The transition an update event describes: `from` is the value before and `to`
     * the value after. Present only on update events (`*.updated`, `*.renamed`,
     * `*_changed`, `api_token.expiry_scheduled`, `environment.line_moved`,
     * `webhook_subscription.routing_headers_*`); created, deleted, enabled, disabled,
     * expired and activated events never carry it. `null` means none: `to: null` means
     * cleared and `from: null` means first set. The value type depends on the event
     * and is given in each event's description. `contact_card.updated` uses
     * `first_name`, `last_name` and `image_url` instead of `from` and `to`, each
     * present only when that field changed.
     */
    change?: Data.Change;

    /**
     * The contact card that changed.
     */
    contact_card?: Data.ContactCard;

    /**
     * An environment, identified by name. Production is
     * `{"name": "Production", "type": "environment"}`; a named environment you created
     * (e.g. "Staging") looks the same shape, just with its own name.
     */
    environment?: Data.Environment;

    /**
     * Lines moved to Production when an environment was deleted.
     */
    lines_moved_to_production?: number;

    /**
     * How the team member signed in. `code` is a one-time code sent by email or text.
     * Only on `team_member.signed_in`.
     */
    method?: 'code' | 'sso' | 'google' | 'apple' | 'linkedin';

    /**
     * The line the change is about, in E.164 format.
     */
    phone_number?: string;

    /**
     * The team member the event is about.
     */
    team_member?: Data.TeamMember;

    /**
     * API tokens revoked when an environment was deleted.
     */
    tokens_revoked?: number;

    /**
     * The webhook subscription that changed.
     */
    webhook_subscription?: Data.WebhookSubscription;
  }

  export namespace Data {
    /**
     * Who made the change. `team_member` carries the member's id, name and email;
     * other types carry no identity. `system` is a change made by Linq, matching
     * "System" on your Activity page. `unknown` means the actor could not be
     * identified.
     */
    export interface Actor {
      type: 'team_member' | 'api' | 'system' | 'unknown';

      /**
       * Team member's user ID. Only for `team_member`.
       */
      id?: string;

      /**
       * Team member's email. Only for `team_member`.
       */
      email?: string;

      /**
       * Team member's name. Only for `team_member`.
       */
      name?: string;
    }

    /**
     * The API token that changed.
     */
    export interface APIToken {
      id: string;

      /**
       * When the token expires; null if it never does.
       */
      expires_at: string | null;

      /**
       * The token's visible prefix.
       */
      token_prefix: string;

      /**
       * Absent when the token has no name.
       */
      name?: string;
    }

    /**
     * The transition an update event describes: `from` is the value before and `to`
     * the value after. Present only on update events (`*.updated`, `*.renamed`,
     * `*_changed`, `api_token.expiry_scheduled`, `environment.line_moved`,
     * `webhook_subscription.routing_headers_*`); created, deleted, enabled, disabled,
     * expired and activated events never carry it. `null` means none: `to: null` means
     * cleared and `from: null` means first set. The value type depends on the event
     * and is given in each event's description. `contact_card.updated` uses
     * `first_name`, `last_name` and `image_url` instead of `from` and `to`, each
     * present only when that field changed.
     */
    export interface Change {
      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      first_name?: Change.FirstName;

      /**
       * The value before the change; null when there was none.
       */
      from?: unknown;

      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      image_url?: Change.ImageURL;

      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      last_name?: Change.LastName;

      /**
       * The value after the change; null when it was cleared.
       */
      to?: unknown;
    }

    export namespace Change {
      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      export interface FirstName {
        /**
         * The value before the change; null when the card had none.
         */
        from: string | null;

        /**
         * The value after the change; null when it was removed.
         */
        to: string | null;
      }

      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      export interface ImageURL {
        /**
         * The value before the change; null when the card had none.
         */
        from: string | null;

        /**
         * The value after the change; null when it was removed.
         */
        to: string | null;
      }

      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      export interface LastName {
        /**
         * The value before the change; null when the card had none.
         */
        from: string | null;

        /**
         * The value after the change; null when it was removed.
         */
        to: string | null;
      }
    }

    /**
     * The contact card that changed.
     */
    export interface ContactCard {
      id: string;

      first_name: string;

      /**
       * Null when the card has no photo.
       */
      image_url: string | null;

      /**
       * Null when the card has no last name.
       */
      last_name: string | null;
    }

    /**
     * An environment, identified by name. Production is
     * `{"name": "Production", "type": "environment"}`; a named environment you created
     * (e.g. "Staging") looks the same shape, just with its own name.
     */
    export interface Environment {
      name: string;

      type: 'environment';
    }

    /**
     * The team member the event is about.
     */
    export interface TeamMember {
      /**
       * The team member's user ID.
       */
      id: string;

      /**
       * Absent when the member has no name.
       */
      name?: string;

      /**
       * Role the member joined with. Only on `team_member.added`.
       */
      role?: 'admin' | 'manager' | 'member';
    }

    /**
     * The webhook subscription that changed.
     */
    export interface WebhookSubscription {
      id: string;

      /**
       * Event types it listens for. Only on `webhook_subscription.created`.
       */
      events?: Array<string>;

      /**
       * Sent without credentials, query string or fragment.
       */
      target_url?: string;
    }
  }
}

/**
 * Webhook payload for account events. One event type per kind of account change.
 * `event_id` is the same on every retry and on every subscription the event is
 * delivered to; use it to deduplicate. `created_at` is when the webhook was
 * created and `data.occurred_at` when the change happened. Events are not
 * guaranteed to arrive in order. Delivery is best-effort: if a delivery still
 * fails after retries, the change remains on your Activity page. Changes to
 * webhook subscriptions are account events too, so a subscription to
 * `webhook_subscription.*` events receives an event about the subscription that
 * was just created or edited.
 */
export interface WebhookSubscriptionPhoneNumbersUpdatedWebhookEvent {
  /**
   * API version for the webhook payload format
   */
  api_version: string;

  /**
   * When the event was created
   */
  created_at: string;

  /**
   * A change on your account, the same change shown on your Activity page. Every
   * event carries `summary`, `occurred_at`, `actor` and `origin`. The object fields
   * (`api_token`, `webhook_subscription`, `environment`, `contact_card`,
   * `phone_number`, `team_member`) identify what changed; on update events `change`
   * describes the transition. Created and deleted events carry only the object that
   * was created or deleted. Fields are absent when they don't apply; `null` appears
   * only inside `change`.
   */
  data: WebhookSubscriptionPhoneNumbersUpdatedWebhookEvent.Data;

  /**
   * Unique identifier for this event (for deduplication)
   */
  event_id: string;

  event_type:
    | 'zero_day_retention.updated'
    | 'phone_number.forwarding_updated'
    | 'environment.line_moved'
    | 'contact_card.created'
    | 'contact_card.updated'
    | 'contact_card.deleted'
    | 'api_token.created'
    | 'api_token.renamed'
    | 'api_token.expiry_scheduled'
    | 'api_token.expired'
    | 'api_token.activated'
    | 'api_token.deleted'
    | 'environment.created'
    | 'environment.renamed'
    | 'environment.deleted'
    | 'webhook_subscription.created'
    | 'webhook_subscription.deleted'
    | 'webhook_subscription.target_url_changed'
    | 'webhook_subscription.enabled'
    | 'webhook_subscription.disabled'
    | 'webhook_subscription.events.updated'
    | 'webhook_subscription.phone_numbers.updated'
    | 'webhook_subscription.routing_headers_set'
    | 'webhook_subscription.routing_headers_cleared'
    | 'team_member.added'
    | 'team_member.signed_in'
    | 'team_member.signed_out'
    | 'message.sent'
    | 'message.received'
    | 'message.read'
    | 'message.delivered'
    | 'message.failed'
    | 'message.edited'
    | 'reaction.added'
    | 'reaction.removed'
    | 'poll.received'
    | 'poll.failed'
    | 'poll.sent'
    | 'poll.delivered'
    | 'poll.read'
    | 'poll.updated'
    | 'poll.vote.added'
    | 'poll.vote.removed'
    | 'poll.reaction.added'
    | 'participant.added'
    | 'participant.removed'
    | 'chat.created'
    | 'chat.group_name_updated'
    | 'chat.group_icon_updated'
    | 'chat.group_name_update_failed'
    | 'chat.group_icon_update_failed'
    | 'chat.background_updated'
    | 'chat.background_update_failed'
    | 'chat.typing_indicator.started'
    | 'chat.typing_indicator.stopped'
    | 'phone_number.status_updated'
    | 'phone_number.assigned'
    | 'phone_number.released'
    | 'phone_number.line_type_updated'
    | 'contact_card.received'
    | 'location.sharing.started'
    | 'location.sharing.stopped'
    | 'payment.succeeded'
    | 'payment.canceled'
    | 'payment.expired'
    | 'payment.declined'
    | 'payment.authorized'
    | 'connection.created'
    | 'connection.revoked';

  /**
   * Partner identifier. Present on all webhooks for cross-referencing.
   */
  partner_id: string;

  /**
   * Trace ID for debugging and correlation across systems.
   */
  trace_id: string;

  /**
   * Date-based webhook payload version. Determined by the `?version=` query
   * parameter in your webhook subscription URL. If no version parameter is
   * specified, defaults based on subscription creation date.
   */
  webhook_version: string;
}

export namespace WebhookSubscriptionPhoneNumbersUpdatedWebhookEvent {
  /**
   * A change on your account, the same change shown on your Activity page. Every
   * event carries `summary`, `occurred_at`, `actor` and `origin`. The object fields
   * (`api_token`, `webhook_subscription`, `environment`, `contact_card`,
   * `phone_number`, `team_member`) identify what changed; on update events `change`
   * describes the transition. Created and deleted events carry only the object that
   * was created or deleted. Fields are absent when they don't apply; `null` appears
   * only inside `change`.
   */
  export interface Data {
    /**
     * Who made the change. `team_member` carries the member's id, name and email;
     * other types carry no identity. `system` is a change made by Linq, matching
     * "System" on your Activity page. `unknown` means the actor could not be
     * identified.
     */
    actor: Data.Actor;

    /**
     * When the change happened.
     */
    occurred_at: string;

    /**
     * Where the change was made.
     */
    origin: 'dashboard' | 'api' | 'linq';

    /**
     * Human-readable label, identical to the Activity page. For display only; the
     * wording may change without a new webhook version.
     */
    summary: string;

    /**
     * The API token that changed.
     */
    api_token?: Data.APIToken;

    /**
     * The transition an update event describes: `from` is the value before and `to`
     * the value after. Present only on update events (`*.updated`, `*.renamed`,
     * `*_changed`, `api_token.expiry_scheduled`, `environment.line_moved`,
     * `webhook_subscription.routing_headers_*`); created, deleted, enabled, disabled,
     * expired and activated events never carry it. `null` means none: `to: null` means
     * cleared and `from: null` means first set. The value type depends on the event
     * and is given in each event's description. `contact_card.updated` uses
     * `first_name`, `last_name` and `image_url` instead of `from` and `to`, each
     * present only when that field changed.
     */
    change?: Data.Change;

    /**
     * The contact card that changed.
     */
    contact_card?: Data.ContactCard;

    /**
     * An environment, identified by name. Production is
     * `{"name": "Production", "type": "environment"}`; a named environment you created
     * (e.g. "Staging") looks the same shape, just with its own name.
     */
    environment?: Data.Environment;

    /**
     * Lines moved to Production when an environment was deleted.
     */
    lines_moved_to_production?: number;

    /**
     * How the team member signed in. `code` is a one-time code sent by email or text.
     * Only on `team_member.signed_in`.
     */
    method?: 'code' | 'sso' | 'google' | 'apple' | 'linkedin';

    /**
     * The line the change is about, in E.164 format.
     */
    phone_number?: string;

    /**
     * The team member the event is about.
     */
    team_member?: Data.TeamMember;

    /**
     * API tokens revoked when an environment was deleted.
     */
    tokens_revoked?: number;

    /**
     * The webhook subscription that changed.
     */
    webhook_subscription?: Data.WebhookSubscription;
  }

  export namespace Data {
    /**
     * Who made the change. `team_member` carries the member's id, name and email;
     * other types carry no identity. `system` is a change made by Linq, matching
     * "System" on your Activity page. `unknown` means the actor could not be
     * identified.
     */
    export interface Actor {
      type: 'team_member' | 'api' | 'system' | 'unknown';

      /**
       * Team member's user ID. Only for `team_member`.
       */
      id?: string;

      /**
       * Team member's email. Only for `team_member`.
       */
      email?: string;

      /**
       * Team member's name. Only for `team_member`.
       */
      name?: string;
    }

    /**
     * The API token that changed.
     */
    export interface APIToken {
      id: string;

      /**
       * When the token expires; null if it never does.
       */
      expires_at: string | null;

      /**
       * The token's visible prefix.
       */
      token_prefix: string;

      /**
       * Absent when the token has no name.
       */
      name?: string;
    }

    /**
     * The transition an update event describes: `from` is the value before and `to`
     * the value after. Present only on update events (`*.updated`, `*.renamed`,
     * `*_changed`, `api_token.expiry_scheduled`, `environment.line_moved`,
     * `webhook_subscription.routing_headers_*`); created, deleted, enabled, disabled,
     * expired and activated events never carry it. `null` means none: `to: null` means
     * cleared and `from: null` means first set. The value type depends on the event
     * and is given in each event's description. `contact_card.updated` uses
     * `first_name`, `last_name` and `image_url` instead of `from` and `to`, each
     * present only when that field changed.
     */
    export interface Change {
      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      first_name?: Change.FirstName;

      /**
       * The value before the change; null when there was none.
       */
      from?: unknown;

      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      image_url?: Change.ImageURL;

      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      last_name?: Change.LastName;

      /**
       * The value after the change; null when it was cleared.
       */
      to?: unknown;
    }

    export namespace Change {
      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      export interface FirstName {
        /**
         * The value before the change; null when the card had none.
         */
        from: string | null;

        /**
         * The value after the change; null when it was removed.
         */
        to: string | null;
      }

      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      export interface ImageURL {
        /**
         * The value before the change; null when the card had none.
         */
        from: string | null;

        /**
         * The value after the change; null when it was removed.
         */
        to: string | null;
      }

      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      export interface LastName {
        /**
         * The value before the change; null when the card had none.
         */
        from: string | null;

        /**
         * The value after the change; null when it was removed.
         */
        to: string | null;
      }
    }

    /**
     * The contact card that changed.
     */
    export interface ContactCard {
      id: string;

      first_name: string;

      /**
       * Null when the card has no photo.
       */
      image_url: string | null;

      /**
       * Null when the card has no last name.
       */
      last_name: string | null;
    }

    /**
     * An environment, identified by name. Production is
     * `{"name": "Production", "type": "environment"}`; a named environment you created
     * (e.g. "Staging") looks the same shape, just with its own name.
     */
    export interface Environment {
      name: string;

      type: 'environment';
    }

    /**
     * The team member the event is about.
     */
    export interface TeamMember {
      /**
       * The team member's user ID.
       */
      id: string;

      /**
       * Absent when the member has no name.
       */
      name?: string;

      /**
       * Role the member joined with. Only on `team_member.added`.
       */
      role?: 'admin' | 'manager' | 'member';
    }

    /**
     * The webhook subscription that changed.
     */
    export interface WebhookSubscription {
      id: string;

      /**
       * Event types it listens for. Only on `webhook_subscription.created`.
       */
      events?: Array<string>;

      /**
       * Sent without credentials, query string or fragment.
       */
      target_url?: string;
    }
  }
}

/**
 * Webhook payload for account events. One event type per kind of account change.
 * `event_id` is the same on every retry and on every subscription the event is
 * delivered to; use it to deduplicate. `created_at` is when the webhook was
 * created and `data.occurred_at` when the change happened. Events are not
 * guaranteed to arrive in order. Delivery is best-effort: if a delivery still
 * fails after retries, the change remains on your Activity page. Changes to
 * webhook subscriptions are account events too, so a subscription to
 * `webhook_subscription.*` events receives an event about the subscription that
 * was just created or edited.
 */
export interface WebhookSubscriptionRoutingHeadersSetWebhookEvent {
  /**
   * API version for the webhook payload format
   */
  api_version: string;

  /**
   * When the event was created
   */
  created_at: string;

  /**
   * A change on your account, the same change shown on your Activity page. Every
   * event carries `summary`, `occurred_at`, `actor` and `origin`. The object fields
   * (`api_token`, `webhook_subscription`, `environment`, `contact_card`,
   * `phone_number`, `team_member`) identify what changed; on update events `change`
   * describes the transition. Created and deleted events carry only the object that
   * was created or deleted. Fields are absent when they don't apply; `null` appears
   * only inside `change`.
   */
  data: WebhookSubscriptionRoutingHeadersSetWebhookEvent.Data;

  /**
   * Unique identifier for this event (for deduplication)
   */
  event_id: string;

  event_type:
    | 'zero_day_retention.updated'
    | 'phone_number.forwarding_updated'
    | 'environment.line_moved'
    | 'contact_card.created'
    | 'contact_card.updated'
    | 'contact_card.deleted'
    | 'api_token.created'
    | 'api_token.renamed'
    | 'api_token.expiry_scheduled'
    | 'api_token.expired'
    | 'api_token.activated'
    | 'api_token.deleted'
    | 'environment.created'
    | 'environment.renamed'
    | 'environment.deleted'
    | 'webhook_subscription.created'
    | 'webhook_subscription.deleted'
    | 'webhook_subscription.target_url_changed'
    | 'webhook_subscription.enabled'
    | 'webhook_subscription.disabled'
    | 'webhook_subscription.events.updated'
    | 'webhook_subscription.phone_numbers.updated'
    | 'webhook_subscription.routing_headers_set'
    | 'webhook_subscription.routing_headers_cleared'
    | 'team_member.added'
    | 'team_member.signed_in'
    | 'team_member.signed_out'
    | 'message.sent'
    | 'message.received'
    | 'message.read'
    | 'message.delivered'
    | 'message.failed'
    | 'message.edited'
    | 'reaction.added'
    | 'reaction.removed'
    | 'poll.received'
    | 'poll.failed'
    | 'poll.sent'
    | 'poll.delivered'
    | 'poll.read'
    | 'poll.updated'
    | 'poll.vote.added'
    | 'poll.vote.removed'
    | 'poll.reaction.added'
    | 'participant.added'
    | 'participant.removed'
    | 'chat.created'
    | 'chat.group_name_updated'
    | 'chat.group_icon_updated'
    | 'chat.group_name_update_failed'
    | 'chat.group_icon_update_failed'
    | 'chat.background_updated'
    | 'chat.background_update_failed'
    | 'chat.typing_indicator.started'
    | 'chat.typing_indicator.stopped'
    | 'phone_number.status_updated'
    | 'phone_number.assigned'
    | 'phone_number.released'
    | 'phone_number.line_type_updated'
    | 'contact_card.received'
    | 'location.sharing.started'
    | 'location.sharing.stopped'
    | 'payment.succeeded'
    | 'payment.canceled'
    | 'payment.expired'
    | 'payment.declined'
    | 'payment.authorized'
    | 'connection.created'
    | 'connection.revoked';

  /**
   * Partner identifier. Present on all webhooks for cross-referencing.
   */
  partner_id: string;

  /**
   * Trace ID for debugging and correlation across systems.
   */
  trace_id: string;

  /**
   * Date-based webhook payload version. Determined by the `?version=` query
   * parameter in your webhook subscription URL. If no version parameter is
   * specified, defaults based on subscription creation date.
   */
  webhook_version: string;
}

export namespace WebhookSubscriptionRoutingHeadersSetWebhookEvent {
  /**
   * A change on your account, the same change shown on your Activity page. Every
   * event carries `summary`, `occurred_at`, `actor` and `origin`. The object fields
   * (`api_token`, `webhook_subscription`, `environment`, `contact_card`,
   * `phone_number`, `team_member`) identify what changed; on update events `change`
   * describes the transition. Created and deleted events carry only the object that
   * was created or deleted. Fields are absent when they don't apply; `null` appears
   * only inside `change`.
   */
  export interface Data {
    /**
     * Who made the change. `team_member` carries the member's id, name and email;
     * other types carry no identity. `system` is a change made by Linq, matching
     * "System" on your Activity page. `unknown` means the actor could not be
     * identified.
     */
    actor: Data.Actor;

    /**
     * When the change happened.
     */
    occurred_at: string;

    /**
     * Where the change was made.
     */
    origin: 'dashboard' | 'api' | 'linq';

    /**
     * Human-readable label, identical to the Activity page. For display only; the
     * wording may change without a new webhook version.
     */
    summary: string;

    /**
     * The API token that changed.
     */
    api_token?: Data.APIToken;

    /**
     * The transition an update event describes: `from` is the value before and `to`
     * the value after. Present only on update events (`*.updated`, `*.renamed`,
     * `*_changed`, `api_token.expiry_scheduled`, `environment.line_moved`,
     * `webhook_subscription.routing_headers_*`); created, deleted, enabled, disabled,
     * expired and activated events never carry it. `null` means none: `to: null` means
     * cleared and `from: null` means first set. The value type depends on the event
     * and is given in each event's description. `contact_card.updated` uses
     * `first_name`, `last_name` and `image_url` instead of `from` and `to`, each
     * present only when that field changed.
     */
    change?: Data.Change;

    /**
     * The contact card that changed.
     */
    contact_card?: Data.ContactCard;

    /**
     * An environment, identified by name. Production is
     * `{"name": "Production", "type": "environment"}`; a named environment you created
     * (e.g. "Staging") looks the same shape, just with its own name.
     */
    environment?: Data.Environment;

    /**
     * Lines moved to Production when an environment was deleted.
     */
    lines_moved_to_production?: number;

    /**
     * How the team member signed in. `code` is a one-time code sent by email or text.
     * Only on `team_member.signed_in`.
     */
    method?: 'code' | 'sso' | 'google' | 'apple' | 'linkedin';

    /**
     * The line the change is about, in E.164 format.
     */
    phone_number?: string;

    /**
     * The team member the event is about.
     */
    team_member?: Data.TeamMember;

    /**
     * API tokens revoked when an environment was deleted.
     */
    tokens_revoked?: number;

    /**
     * The webhook subscription that changed.
     */
    webhook_subscription?: Data.WebhookSubscription;
  }

  export namespace Data {
    /**
     * Who made the change. `team_member` carries the member's id, name and email;
     * other types carry no identity. `system` is a change made by Linq, matching
     * "System" on your Activity page. `unknown` means the actor could not be
     * identified.
     */
    export interface Actor {
      type: 'team_member' | 'api' | 'system' | 'unknown';

      /**
       * Team member's user ID. Only for `team_member`.
       */
      id?: string;

      /**
       * Team member's email. Only for `team_member`.
       */
      email?: string;

      /**
       * Team member's name. Only for `team_member`.
       */
      name?: string;
    }

    /**
     * The API token that changed.
     */
    export interface APIToken {
      id: string;

      /**
       * When the token expires; null if it never does.
       */
      expires_at: string | null;

      /**
       * The token's visible prefix.
       */
      token_prefix: string;

      /**
       * Absent when the token has no name.
       */
      name?: string;
    }

    /**
     * The transition an update event describes: `from` is the value before and `to`
     * the value after. Present only on update events (`*.updated`, `*.renamed`,
     * `*_changed`, `api_token.expiry_scheduled`, `environment.line_moved`,
     * `webhook_subscription.routing_headers_*`); created, deleted, enabled, disabled,
     * expired and activated events never carry it. `null` means none: `to: null` means
     * cleared and `from: null` means first set. The value type depends on the event
     * and is given in each event's description. `contact_card.updated` uses
     * `first_name`, `last_name` and `image_url` instead of `from` and `to`, each
     * present only when that field changed.
     */
    export interface Change {
      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      first_name?: Change.FirstName;

      /**
       * The value before the change; null when there was none.
       */
      from?: unknown;

      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      image_url?: Change.ImageURL;

      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      last_name?: Change.LastName;

      /**
       * The value after the change; null when it was cleared.
       */
      to?: unknown;
    }

    export namespace Change {
      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      export interface FirstName {
        /**
         * The value before the change; null when the card had none.
         */
        from: string | null;

        /**
         * The value after the change; null when it was removed.
         */
        to: string | null;
      }

      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      export interface ImageURL {
        /**
         * The value before the change; null when the card had none.
         */
        from: string | null;

        /**
         * The value after the change; null when it was removed.
         */
        to: string | null;
      }

      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      export interface LastName {
        /**
         * The value before the change; null when the card had none.
         */
        from: string | null;

        /**
         * The value after the change; null when it was removed.
         */
        to: string | null;
      }
    }

    /**
     * The contact card that changed.
     */
    export interface ContactCard {
      id: string;

      first_name: string;

      /**
       * Null when the card has no photo.
       */
      image_url: string | null;

      /**
       * Null when the card has no last name.
       */
      last_name: string | null;
    }

    /**
     * An environment, identified by name. Production is
     * `{"name": "Production", "type": "environment"}`; a named environment you created
     * (e.g. "Staging") looks the same shape, just with its own name.
     */
    export interface Environment {
      name: string;

      type: 'environment';
    }

    /**
     * The team member the event is about.
     */
    export interface TeamMember {
      /**
       * The team member's user ID.
       */
      id: string;

      /**
       * Absent when the member has no name.
       */
      name?: string;

      /**
       * Role the member joined with. Only on `team_member.added`.
       */
      role?: 'admin' | 'manager' | 'member';
    }

    /**
     * The webhook subscription that changed.
     */
    export interface WebhookSubscription {
      id: string;

      /**
       * Event types it listens for. Only on `webhook_subscription.created`.
       */
      events?: Array<string>;

      /**
       * Sent without credentials, query string or fragment.
       */
      target_url?: string;
    }
  }
}

/**
 * Webhook payload for account events. One event type per kind of account change.
 * `event_id` is the same on every retry and on every subscription the event is
 * delivered to; use it to deduplicate. `created_at` is when the webhook was
 * created and `data.occurred_at` when the change happened. Events are not
 * guaranteed to arrive in order. Delivery is best-effort: if a delivery still
 * fails after retries, the change remains on your Activity page. Changes to
 * webhook subscriptions are account events too, so a subscription to
 * `webhook_subscription.*` events receives an event about the subscription that
 * was just created or edited.
 */
export interface WebhookSubscriptionRoutingHeadersClearedWebhookEvent {
  /**
   * API version for the webhook payload format
   */
  api_version: string;

  /**
   * When the event was created
   */
  created_at: string;

  /**
   * A change on your account, the same change shown on your Activity page. Every
   * event carries `summary`, `occurred_at`, `actor` and `origin`. The object fields
   * (`api_token`, `webhook_subscription`, `environment`, `contact_card`,
   * `phone_number`, `team_member`) identify what changed; on update events `change`
   * describes the transition. Created and deleted events carry only the object that
   * was created or deleted. Fields are absent when they don't apply; `null` appears
   * only inside `change`.
   */
  data: WebhookSubscriptionRoutingHeadersClearedWebhookEvent.Data;

  /**
   * Unique identifier for this event (for deduplication)
   */
  event_id: string;

  event_type:
    | 'zero_day_retention.updated'
    | 'phone_number.forwarding_updated'
    | 'environment.line_moved'
    | 'contact_card.created'
    | 'contact_card.updated'
    | 'contact_card.deleted'
    | 'api_token.created'
    | 'api_token.renamed'
    | 'api_token.expiry_scheduled'
    | 'api_token.expired'
    | 'api_token.activated'
    | 'api_token.deleted'
    | 'environment.created'
    | 'environment.renamed'
    | 'environment.deleted'
    | 'webhook_subscription.created'
    | 'webhook_subscription.deleted'
    | 'webhook_subscription.target_url_changed'
    | 'webhook_subscription.enabled'
    | 'webhook_subscription.disabled'
    | 'webhook_subscription.events.updated'
    | 'webhook_subscription.phone_numbers.updated'
    | 'webhook_subscription.routing_headers_set'
    | 'webhook_subscription.routing_headers_cleared'
    | 'team_member.added'
    | 'team_member.signed_in'
    | 'team_member.signed_out'
    | 'message.sent'
    | 'message.received'
    | 'message.read'
    | 'message.delivered'
    | 'message.failed'
    | 'message.edited'
    | 'reaction.added'
    | 'reaction.removed'
    | 'poll.received'
    | 'poll.failed'
    | 'poll.sent'
    | 'poll.delivered'
    | 'poll.read'
    | 'poll.updated'
    | 'poll.vote.added'
    | 'poll.vote.removed'
    | 'poll.reaction.added'
    | 'participant.added'
    | 'participant.removed'
    | 'chat.created'
    | 'chat.group_name_updated'
    | 'chat.group_icon_updated'
    | 'chat.group_name_update_failed'
    | 'chat.group_icon_update_failed'
    | 'chat.background_updated'
    | 'chat.background_update_failed'
    | 'chat.typing_indicator.started'
    | 'chat.typing_indicator.stopped'
    | 'phone_number.status_updated'
    | 'phone_number.assigned'
    | 'phone_number.released'
    | 'phone_number.line_type_updated'
    | 'contact_card.received'
    | 'location.sharing.started'
    | 'location.sharing.stopped'
    | 'payment.succeeded'
    | 'payment.canceled'
    | 'payment.expired'
    | 'payment.declined'
    | 'payment.authorized'
    | 'connection.created'
    | 'connection.revoked';

  /**
   * Partner identifier. Present on all webhooks for cross-referencing.
   */
  partner_id: string;

  /**
   * Trace ID for debugging and correlation across systems.
   */
  trace_id: string;

  /**
   * Date-based webhook payload version. Determined by the `?version=` query
   * parameter in your webhook subscription URL. If no version parameter is
   * specified, defaults based on subscription creation date.
   */
  webhook_version: string;
}

export namespace WebhookSubscriptionRoutingHeadersClearedWebhookEvent {
  /**
   * A change on your account, the same change shown on your Activity page. Every
   * event carries `summary`, `occurred_at`, `actor` and `origin`. The object fields
   * (`api_token`, `webhook_subscription`, `environment`, `contact_card`,
   * `phone_number`, `team_member`) identify what changed; on update events `change`
   * describes the transition. Created and deleted events carry only the object that
   * was created or deleted. Fields are absent when they don't apply; `null` appears
   * only inside `change`.
   */
  export interface Data {
    /**
     * Who made the change. `team_member` carries the member's id, name and email;
     * other types carry no identity. `system` is a change made by Linq, matching
     * "System" on your Activity page. `unknown` means the actor could not be
     * identified.
     */
    actor: Data.Actor;

    /**
     * When the change happened.
     */
    occurred_at: string;

    /**
     * Where the change was made.
     */
    origin: 'dashboard' | 'api' | 'linq';

    /**
     * Human-readable label, identical to the Activity page. For display only; the
     * wording may change without a new webhook version.
     */
    summary: string;

    /**
     * The API token that changed.
     */
    api_token?: Data.APIToken;

    /**
     * The transition an update event describes: `from` is the value before and `to`
     * the value after. Present only on update events (`*.updated`, `*.renamed`,
     * `*_changed`, `api_token.expiry_scheduled`, `environment.line_moved`,
     * `webhook_subscription.routing_headers_*`); created, deleted, enabled, disabled,
     * expired and activated events never carry it. `null` means none: `to: null` means
     * cleared and `from: null` means first set. The value type depends on the event
     * and is given in each event's description. `contact_card.updated` uses
     * `first_name`, `last_name` and `image_url` instead of `from` and `to`, each
     * present only when that field changed.
     */
    change?: Data.Change;

    /**
     * The contact card that changed.
     */
    contact_card?: Data.ContactCard;

    /**
     * An environment, identified by name. Production is
     * `{"name": "Production", "type": "environment"}`; a named environment you created
     * (e.g. "Staging") looks the same shape, just with its own name.
     */
    environment?: Data.Environment;

    /**
     * Lines moved to Production when an environment was deleted.
     */
    lines_moved_to_production?: number;

    /**
     * How the team member signed in. `code` is a one-time code sent by email or text.
     * Only on `team_member.signed_in`.
     */
    method?: 'code' | 'sso' | 'google' | 'apple' | 'linkedin';

    /**
     * The line the change is about, in E.164 format.
     */
    phone_number?: string;

    /**
     * The team member the event is about.
     */
    team_member?: Data.TeamMember;

    /**
     * API tokens revoked when an environment was deleted.
     */
    tokens_revoked?: number;

    /**
     * The webhook subscription that changed.
     */
    webhook_subscription?: Data.WebhookSubscription;
  }

  export namespace Data {
    /**
     * Who made the change. `team_member` carries the member's id, name and email;
     * other types carry no identity. `system` is a change made by Linq, matching
     * "System" on your Activity page. `unknown` means the actor could not be
     * identified.
     */
    export interface Actor {
      type: 'team_member' | 'api' | 'system' | 'unknown';

      /**
       * Team member's user ID. Only for `team_member`.
       */
      id?: string;

      /**
       * Team member's email. Only for `team_member`.
       */
      email?: string;

      /**
       * Team member's name. Only for `team_member`.
       */
      name?: string;
    }

    /**
     * The API token that changed.
     */
    export interface APIToken {
      id: string;

      /**
       * When the token expires; null if it never does.
       */
      expires_at: string | null;

      /**
       * The token's visible prefix.
       */
      token_prefix: string;

      /**
       * Absent when the token has no name.
       */
      name?: string;
    }

    /**
     * The transition an update event describes: `from` is the value before and `to`
     * the value after. Present only on update events (`*.updated`, `*.renamed`,
     * `*_changed`, `api_token.expiry_scheduled`, `environment.line_moved`,
     * `webhook_subscription.routing_headers_*`); created, deleted, enabled, disabled,
     * expired and activated events never carry it. `null` means none: `to: null` means
     * cleared and `from: null` means first set. The value type depends on the event
     * and is given in each event's description. `contact_card.updated` uses
     * `first_name`, `last_name` and `image_url` instead of `from` and `to`, each
     * present only when that field changed.
     */
    export interface Change {
      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      first_name?: Change.FirstName;

      /**
       * The value before the change; null when there was none.
       */
      from?: unknown;

      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      image_url?: Change.ImageURL;

      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      last_name?: Change.LastName;

      /**
       * The value after the change; null when it was cleared.
       */
      to?: unknown;
    }

    export namespace Change {
      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      export interface FirstName {
        /**
         * The value before the change; null when the card had none.
         */
        from: string | null;

        /**
         * The value after the change; null when it was removed.
         */
        to: string | null;
      }

      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      export interface ImageURL {
        /**
         * The value before the change; null when the card had none.
         */
        from: string | null;

        /**
         * The value after the change; null when it was removed.
         */
        to: string | null;
      }

      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      export interface LastName {
        /**
         * The value before the change; null when the card had none.
         */
        from: string | null;

        /**
         * The value after the change; null when it was removed.
         */
        to: string | null;
      }
    }

    /**
     * The contact card that changed.
     */
    export interface ContactCard {
      id: string;

      first_name: string;

      /**
       * Null when the card has no photo.
       */
      image_url: string | null;

      /**
       * Null when the card has no last name.
       */
      last_name: string | null;
    }

    /**
     * An environment, identified by name. Production is
     * `{"name": "Production", "type": "environment"}`; a named environment you created
     * (e.g. "Staging") looks the same shape, just with its own name.
     */
    export interface Environment {
      name: string;

      type: 'environment';
    }

    /**
     * The team member the event is about.
     */
    export interface TeamMember {
      /**
       * The team member's user ID.
       */
      id: string;

      /**
       * Absent when the member has no name.
       */
      name?: string;

      /**
       * Role the member joined with. Only on `team_member.added`.
       */
      role?: 'admin' | 'manager' | 'member';
    }

    /**
     * The webhook subscription that changed.
     */
    export interface WebhookSubscription {
      id: string;

      /**
       * Event types it listens for. Only on `webhook_subscription.created`.
       */
      events?: Array<string>;

      /**
       * Sent without credentials, query string or fragment.
       */
      target_url?: string;
    }
  }
}

/**
 * Webhook payload for account events. One event type per kind of account change.
 * `event_id` is the same on every retry and on every subscription the event is
 * delivered to; use it to deduplicate. `created_at` is when the webhook was
 * created and `data.occurred_at` when the change happened. Events are not
 * guaranteed to arrive in order. Delivery is best-effort: if a delivery still
 * fails after retries, the change remains on your Activity page. Changes to
 * webhook subscriptions are account events too, so a subscription to
 * `webhook_subscription.*` events receives an event about the subscription that
 * was just created or edited.
 */
export interface TeamMemberAddedWebhookEvent {
  /**
   * API version for the webhook payload format
   */
  api_version: string;

  /**
   * When the event was created
   */
  created_at: string;

  /**
   * A change on your account, the same change shown on your Activity page. Every
   * event carries `summary`, `occurred_at`, `actor` and `origin`. The object fields
   * (`api_token`, `webhook_subscription`, `environment`, `contact_card`,
   * `phone_number`, `team_member`) identify what changed; on update events `change`
   * describes the transition. Created and deleted events carry only the object that
   * was created or deleted. Fields are absent when they don't apply; `null` appears
   * only inside `change`.
   */
  data: TeamMemberAddedWebhookEvent.Data;

  /**
   * Unique identifier for this event (for deduplication)
   */
  event_id: string;

  event_type:
    | 'zero_day_retention.updated'
    | 'phone_number.forwarding_updated'
    | 'environment.line_moved'
    | 'contact_card.created'
    | 'contact_card.updated'
    | 'contact_card.deleted'
    | 'api_token.created'
    | 'api_token.renamed'
    | 'api_token.expiry_scheduled'
    | 'api_token.expired'
    | 'api_token.activated'
    | 'api_token.deleted'
    | 'environment.created'
    | 'environment.renamed'
    | 'environment.deleted'
    | 'webhook_subscription.created'
    | 'webhook_subscription.deleted'
    | 'webhook_subscription.target_url_changed'
    | 'webhook_subscription.enabled'
    | 'webhook_subscription.disabled'
    | 'webhook_subscription.events.updated'
    | 'webhook_subscription.phone_numbers.updated'
    | 'webhook_subscription.routing_headers_set'
    | 'webhook_subscription.routing_headers_cleared'
    | 'team_member.added'
    | 'team_member.signed_in'
    | 'team_member.signed_out'
    | 'message.sent'
    | 'message.received'
    | 'message.read'
    | 'message.delivered'
    | 'message.failed'
    | 'message.edited'
    | 'reaction.added'
    | 'reaction.removed'
    | 'poll.received'
    | 'poll.failed'
    | 'poll.sent'
    | 'poll.delivered'
    | 'poll.read'
    | 'poll.updated'
    | 'poll.vote.added'
    | 'poll.vote.removed'
    | 'poll.reaction.added'
    | 'participant.added'
    | 'participant.removed'
    | 'chat.created'
    | 'chat.group_name_updated'
    | 'chat.group_icon_updated'
    | 'chat.group_name_update_failed'
    | 'chat.group_icon_update_failed'
    | 'chat.background_updated'
    | 'chat.background_update_failed'
    | 'chat.typing_indicator.started'
    | 'chat.typing_indicator.stopped'
    | 'phone_number.status_updated'
    | 'phone_number.assigned'
    | 'phone_number.released'
    | 'phone_number.line_type_updated'
    | 'contact_card.received'
    | 'location.sharing.started'
    | 'location.sharing.stopped'
    | 'payment.succeeded'
    | 'payment.canceled'
    | 'payment.expired'
    | 'payment.declined'
    | 'payment.authorized'
    | 'connection.created'
    | 'connection.revoked';

  /**
   * Partner identifier. Present on all webhooks for cross-referencing.
   */
  partner_id: string;

  /**
   * Trace ID for debugging and correlation across systems.
   */
  trace_id: string;

  /**
   * Date-based webhook payload version. Determined by the `?version=` query
   * parameter in your webhook subscription URL. If no version parameter is
   * specified, defaults based on subscription creation date.
   */
  webhook_version: string;
}

export namespace TeamMemberAddedWebhookEvent {
  /**
   * A change on your account, the same change shown on your Activity page. Every
   * event carries `summary`, `occurred_at`, `actor` and `origin`. The object fields
   * (`api_token`, `webhook_subscription`, `environment`, `contact_card`,
   * `phone_number`, `team_member`) identify what changed; on update events `change`
   * describes the transition. Created and deleted events carry only the object that
   * was created or deleted. Fields are absent when they don't apply; `null` appears
   * only inside `change`.
   */
  export interface Data {
    /**
     * Who made the change. `team_member` carries the member's id, name and email;
     * other types carry no identity. `system` is a change made by Linq, matching
     * "System" on your Activity page. `unknown` means the actor could not be
     * identified.
     */
    actor: Data.Actor;

    /**
     * When the change happened.
     */
    occurred_at: string;

    /**
     * Where the change was made.
     */
    origin: 'dashboard' | 'api' | 'linq';

    /**
     * Human-readable label, identical to the Activity page. For display only; the
     * wording may change without a new webhook version.
     */
    summary: string;

    /**
     * The API token that changed.
     */
    api_token?: Data.APIToken;

    /**
     * The transition an update event describes: `from` is the value before and `to`
     * the value after. Present only on update events (`*.updated`, `*.renamed`,
     * `*_changed`, `api_token.expiry_scheduled`, `environment.line_moved`,
     * `webhook_subscription.routing_headers_*`); created, deleted, enabled, disabled,
     * expired and activated events never carry it. `null` means none: `to: null` means
     * cleared and `from: null` means first set. The value type depends on the event
     * and is given in each event's description. `contact_card.updated` uses
     * `first_name`, `last_name` and `image_url` instead of `from` and `to`, each
     * present only when that field changed.
     */
    change?: Data.Change;

    /**
     * The contact card that changed.
     */
    contact_card?: Data.ContactCard;

    /**
     * An environment, identified by name. Production is
     * `{"name": "Production", "type": "environment"}`; a named environment you created
     * (e.g. "Staging") looks the same shape, just with its own name.
     */
    environment?: Data.Environment;

    /**
     * Lines moved to Production when an environment was deleted.
     */
    lines_moved_to_production?: number;

    /**
     * How the team member signed in. `code` is a one-time code sent by email or text.
     * Only on `team_member.signed_in`.
     */
    method?: 'code' | 'sso' | 'google' | 'apple' | 'linkedin';

    /**
     * The line the change is about, in E.164 format.
     */
    phone_number?: string;

    /**
     * The team member the event is about.
     */
    team_member?: Data.TeamMember;

    /**
     * API tokens revoked when an environment was deleted.
     */
    tokens_revoked?: number;

    /**
     * The webhook subscription that changed.
     */
    webhook_subscription?: Data.WebhookSubscription;
  }

  export namespace Data {
    /**
     * Who made the change. `team_member` carries the member's id, name and email;
     * other types carry no identity. `system` is a change made by Linq, matching
     * "System" on your Activity page. `unknown` means the actor could not be
     * identified.
     */
    export interface Actor {
      type: 'team_member' | 'api' | 'system' | 'unknown';

      /**
       * Team member's user ID. Only for `team_member`.
       */
      id?: string;

      /**
       * Team member's email. Only for `team_member`.
       */
      email?: string;

      /**
       * Team member's name. Only for `team_member`.
       */
      name?: string;
    }

    /**
     * The API token that changed.
     */
    export interface APIToken {
      id: string;

      /**
       * When the token expires; null if it never does.
       */
      expires_at: string | null;

      /**
       * The token's visible prefix.
       */
      token_prefix: string;

      /**
       * Absent when the token has no name.
       */
      name?: string;
    }

    /**
     * The transition an update event describes: `from` is the value before and `to`
     * the value after. Present only on update events (`*.updated`, `*.renamed`,
     * `*_changed`, `api_token.expiry_scheduled`, `environment.line_moved`,
     * `webhook_subscription.routing_headers_*`); created, deleted, enabled, disabled,
     * expired and activated events never carry it. `null` means none: `to: null` means
     * cleared and `from: null` means first set. The value type depends on the event
     * and is given in each event's description. `contact_card.updated` uses
     * `first_name`, `last_name` and `image_url` instead of `from` and `to`, each
     * present only when that field changed.
     */
    export interface Change {
      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      first_name?: Change.FirstName;

      /**
       * The value before the change; null when there was none.
       */
      from?: unknown;

      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      image_url?: Change.ImageURL;

      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      last_name?: Change.LastName;

      /**
       * The value after the change; null when it was cleared.
       */
      to?: unknown;
    }

    export namespace Change {
      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      export interface FirstName {
        /**
         * The value before the change; null when the card had none.
         */
        from: string | null;

        /**
         * The value after the change; null when it was removed.
         */
        to: string | null;
      }

      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      export interface ImageURL {
        /**
         * The value before the change; null when the card had none.
         */
        from: string | null;

        /**
         * The value after the change; null when it was removed.
         */
        to: string | null;
      }

      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      export interface LastName {
        /**
         * The value before the change; null when the card had none.
         */
        from: string | null;

        /**
         * The value after the change; null when it was removed.
         */
        to: string | null;
      }
    }

    /**
     * The contact card that changed.
     */
    export interface ContactCard {
      id: string;

      first_name: string;

      /**
       * Null when the card has no photo.
       */
      image_url: string | null;

      /**
       * Null when the card has no last name.
       */
      last_name: string | null;
    }

    /**
     * An environment, identified by name. Production is
     * `{"name": "Production", "type": "environment"}`; a named environment you created
     * (e.g. "Staging") looks the same shape, just with its own name.
     */
    export interface Environment {
      name: string;

      type: 'environment';
    }

    /**
     * The team member the event is about.
     */
    export interface TeamMember {
      /**
       * The team member's user ID.
       */
      id: string;

      /**
       * Absent when the member has no name.
       */
      name?: string;

      /**
       * Role the member joined with. Only on `team_member.added`.
       */
      role?: 'admin' | 'manager' | 'member';
    }

    /**
     * The webhook subscription that changed.
     */
    export interface WebhookSubscription {
      id: string;

      /**
       * Event types it listens for. Only on `webhook_subscription.created`.
       */
      events?: Array<string>;

      /**
       * Sent without credentials, query string or fragment.
       */
      target_url?: string;
    }
  }
}

/**
 * Webhook payload for account events. One event type per kind of account change.
 * `event_id` is the same on every retry and on every subscription the event is
 * delivered to; use it to deduplicate. `created_at` is when the webhook was
 * created and `data.occurred_at` when the change happened. Events are not
 * guaranteed to arrive in order. Delivery is best-effort: if a delivery still
 * fails after retries, the change remains on your Activity page. Changes to
 * webhook subscriptions are account events too, so a subscription to
 * `webhook_subscription.*` events receives an event about the subscription that
 * was just created or edited.
 */
export interface TeamMemberSignedInWebhookEvent {
  /**
   * API version for the webhook payload format
   */
  api_version: string;

  /**
   * When the event was created
   */
  created_at: string;

  /**
   * A change on your account, the same change shown on your Activity page. Every
   * event carries `summary`, `occurred_at`, `actor` and `origin`. The object fields
   * (`api_token`, `webhook_subscription`, `environment`, `contact_card`,
   * `phone_number`, `team_member`) identify what changed; on update events `change`
   * describes the transition. Created and deleted events carry only the object that
   * was created or deleted. Fields are absent when they don't apply; `null` appears
   * only inside `change`.
   */
  data: TeamMemberSignedInWebhookEvent.Data;

  /**
   * Unique identifier for this event (for deduplication)
   */
  event_id: string;

  event_type:
    | 'zero_day_retention.updated'
    | 'phone_number.forwarding_updated'
    | 'environment.line_moved'
    | 'contact_card.created'
    | 'contact_card.updated'
    | 'contact_card.deleted'
    | 'api_token.created'
    | 'api_token.renamed'
    | 'api_token.expiry_scheduled'
    | 'api_token.expired'
    | 'api_token.activated'
    | 'api_token.deleted'
    | 'environment.created'
    | 'environment.renamed'
    | 'environment.deleted'
    | 'webhook_subscription.created'
    | 'webhook_subscription.deleted'
    | 'webhook_subscription.target_url_changed'
    | 'webhook_subscription.enabled'
    | 'webhook_subscription.disabled'
    | 'webhook_subscription.events.updated'
    | 'webhook_subscription.phone_numbers.updated'
    | 'webhook_subscription.routing_headers_set'
    | 'webhook_subscription.routing_headers_cleared'
    | 'team_member.added'
    | 'team_member.signed_in'
    | 'team_member.signed_out'
    | 'message.sent'
    | 'message.received'
    | 'message.read'
    | 'message.delivered'
    | 'message.failed'
    | 'message.edited'
    | 'reaction.added'
    | 'reaction.removed'
    | 'poll.received'
    | 'poll.failed'
    | 'poll.sent'
    | 'poll.delivered'
    | 'poll.read'
    | 'poll.updated'
    | 'poll.vote.added'
    | 'poll.vote.removed'
    | 'poll.reaction.added'
    | 'participant.added'
    | 'participant.removed'
    | 'chat.created'
    | 'chat.group_name_updated'
    | 'chat.group_icon_updated'
    | 'chat.group_name_update_failed'
    | 'chat.group_icon_update_failed'
    | 'chat.background_updated'
    | 'chat.background_update_failed'
    | 'chat.typing_indicator.started'
    | 'chat.typing_indicator.stopped'
    | 'phone_number.status_updated'
    | 'phone_number.assigned'
    | 'phone_number.released'
    | 'phone_number.line_type_updated'
    | 'contact_card.received'
    | 'location.sharing.started'
    | 'location.sharing.stopped'
    | 'payment.succeeded'
    | 'payment.canceled'
    | 'payment.expired'
    | 'payment.declined'
    | 'payment.authorized'
    | 'connection.created'
    | 'connection.revoked';

  /**
   * Partner identifier. Present on all webhooks for cross-referencing.
   */
  partner_id: string;

  /**
   * Trace ID for debugging and correlation across systems.
   */
  trace_id: string;

  /**
   * Date-based webhook payload version. Determined by the `?version=` query
   * parameter in your webhook subscription URL. If no version parameter is
   * specified, defaults based on subscription creation date.
   */
  webhook_version: string;
}

export namespace TeamMemberSignedInWebhookEvent {
  /**
   * A change on your account, the same change shown on your Activity page. Every
   * event carries `summary`, `occurred_at`, `actor` and `origin`. The object fields
   * (`api_token`, `webhook_subscription`, `environment`, `contact_card`,
   * `phone_number`, `team_member`) identify what changed; on update events `change`
   * describes the transition. Created and deleted events carry only the object that
   * was created or deleted. Fields are absent when they don't apply; `null` appears
   * only inside `change`.
   */
  export interface Data {
    /**
     * Who made the change. `team_member` carries the member's id, name and email;
     * other types carry no identity. `system` is a change made by Linq, matching
     * "System" on your Activity page. `unknown` means the actor could not be
     * identified.
     */
    actor: Data.Actor;

    /**
     * When the change happened.
     */
    occurred_at: string;

    /**
     * Where the change was made.
     */
    origin: 'dashboard' | 'api' | 'linq';

    /**
     * Human-readable label, identical to the Activity page. For display only; the
     * wording may change without a new webhook version.
     */
    summary: string;

    /**
     * The API token that changed.
     */
    api_token?: Data.APIToken;

    /**
     * The transition an update event describes: `from` is the value before and `to`
     * the value after. Present only on update events (`*.updated`, `*.renamed`,
     * `*_changed`, `api_token.expiry_scheduled`, `environment.line_moved`,
     * `webhook_subscription.routing_headers_*`); created, deleted, enabled, disabled,
     * expired and activated events never carry it. `null` means none: `to: null` means
     * cleared and `from: null` means first set. The value type depends on the event
     * and is given in each event's description. `contact_card.updated` uses
     * `first_name`, `last_name` and `image_url` instead of `from` and `to`, each
     * present only when that field changed.
     */
    change?: Data.Change;

    /**
     * The contact card that changed.
     */
    contact_card?: Data.ContactCard;

    /**
     * An environment, identified by name. Production is
     * `{"name": "Production", "type": "environment"}`; a named environment you created
     * (e.g. "Staging") looks the same shape, just with its own name.
     */
    environment?: Data.Environment;

    /**
     * Lines moved to Production when an environment was deleted.
     */
    lines_moved_to_production?: number;

    /**
     * How the team member signed in. `code` is a one-time code sent by email or text.
     * Only on `team_member.signed_in`.
     */
    method?: 'code' | 'sso' | 'google' | 'apple' | 'linkedin';

    /**
     * The line the change is about, in E.164 format.
     */
    phone_number?: string;

    /**
     * The team member the event is about.
     */
    team_member?: Data.TeamMember;

    /**
     * API tokens revoked when an environment was deleted.
     */
    tokens_revoked?: number;

    /**
     * The webhook subscription that changed.
     */
    webhook_subscription?: Data.WebhookSubscription;
  }

  export namespace Data {
    /**
     * Who made the change. `team_member` carries the member's id, name and email;
     * other types carry no identity. `system` is a change made by Linq, matching
     * "System" on your Activity page. `unknown` means the actor could not be
     * identified.
     */
    export interface Actor {
      type: 'team_member' | 'api' | 'system' | 'unknown';

      /**
       * Team member's user ID. Only for `team_member`.
       */
      id?: string;

      /**
       * Team member's email. Only for `team_member`.
       */
      email?: string;

      /**
       * Team member's name. Only for `team_member`.
       */
      name?: string;
    }

    /**
     * The API token that changed.
     */
    export interface APIToken {
      id: string;

      /**
       * When the token expires; null if it never does.
       */
      expires_at: string | null;

      /**
       * The token's visible prefix.
       */
      token_prefix: string;

      /**
       * Absent when the token has no name.
       */
      name?: string;
    }

    /**
     * The transition an update event describes: `from` is the value before and `to`
     * the value after. Present only on update events (`*.updated`, `*.renamed`,
     * `*_changed`, `api_token.expiry_scheduled`, `environment.line_moved`,
     * `webhook_subscription.routing_headers_*`); created, deleted, enabled, disabled,
     * expired and activated events never carry it. `null` means none: `to: null` means
     * cleared and `from: null` means first set. The value type depends on the event
     * and is given in each event's description. `contact_card.updated` uses
     * `first_name`, `last_name` and `image_url` instead of `from` and `to`, each
     * present only when that field changed.
     */
    export interface Change {
      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      first_name?: Change.FirstName;

      /**
       * The value before the change; null when there was none.
       */
      from?: unknown;

      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      image_url?: Change.ImageURL;

      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      last_name?: Change.LastName;

      /**
       * The value after the change; null when it was cleared.
       */
      to?: unknown;
    }

    export namespace Change {
      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      export interface FirstName {
        /**
         * The value before the change; null when the card had none.
         */
        from: string | null;

        /**
         * The value after the change; null when it was removed.
         */
        to: string | null;
      }

      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      export interface ImageURL {
        /**
         * The value before the change; null when the card had none.
         */
        from: string | null;

        /**
         * The value after the change; null when it was removed.
         */
        to: string | null;
      }

      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      export interface LastName {
        /**
         * The value before the change; null when the card had none.
         */
        from: string | null;

        /**
         * The value after the change; null when it was removed.
         */
        to: string | null;
      }
    }

    /**
     * The contact card that changed.
     */
    export interface ContactCard {
      id: string;

      first_name: string;

      /**
       * Null when the card has no photo.
       */
      image_url: string | null;

      /**
       * Null when the card has no last name.
       */
      last_name: string | null;
    }

    /**
     * An environment, identified by name. Production is
     * `{"name": "Production", "type": "environment"}`; a named environment you created
     * (e.g. "Staging") looks the same shape, just with its own name.
     */
    export interface Environment {
      name: string;

      type: 'environment';
    }

    /**
     * The team member the event is about.
     */
    export interface TeamMember {
      /**
       * The team member's user ID.
       */
      id: string;

      /**
       * Absent when the member has no name.
       */
      name?: string;

      /**
       * Role the member joined with. Only on `team_member.added`.
       */
      role?: 'admin' | 'manager' | 'member';
    }

    /**
     * The webhook subscription that changed.
     */
    export interface WebhookSubscription {
      id: string;

      /**
       * Event types it listens for. Only on `webhook_subscription.created`.
       */
      events?: Array<string>;

      /**
       * Sent without credentials, query string or fragment.
       */
      target_url?: string;
    }
  }
}

/**
 * Webhook payload for account events. One event type per kind of account change.
 * `event_id` is the same on every retry and on every subscription the event is
 * delivered to; use it to deduplicate. `created_at` is when the webhook was
 * created and `data.occurred_at` when the change happened. Events are not
 * guaranteed to arrive in order. Delivery is best-effort: if a delivery still
 * fails after retries, the change remains on your Activity page. Changes to
 * webhook subscriptions are account events too, so a subscription to
 * `webhook_subscription.*` events receives an event about the subscription that
 * was just created or edited.
 */
export interface TeamMemberSignedOutWebhookEvent {
  /**
   * API version for the webhook payload format
   */
  api_version: string;

  /**
   * When the event was created
   */
  created_at: string;

  /**
   * A change on your account, the same change shown on your Activity page. Every
   * event carries `summary`, `occurred_at`, `actor` and `origin`. The object fields
   * (`api_token`, `webhook_subscription`, `environment`, `contact_card`,
   * `phone_number`, `team_member`) identify what changed; on update events `change`
   * describes the transition. Created and deleted events carry only the object that
   * was created or deleted. Fields are absent when they don't apply; `null` appears
   * only inside `change`.
   */
  data: TeamMemberSignedOutWebhookEvent.Data;

  /**
   * Unique identifier for this event (for deduplication)
   */
  event_id: string;

  event_type:
    | 'zero_day_retention.updated'
    | 'phone_number.forwarding_updated'
    | 'environment.line_moved'
    | 'contact_card.created'
    | 'contact_card.updated'
    | 'contact_card.deleted'
    | 'api_token.created'
    | 'api_token.renamed'
    | 'api_token.expiry_scheduled'
    | 'api_token.expired'
    | 'api_token.activated'
    | 'api_token.deleted'
    | 'environment.created'
    | 'environment.renamed'
    | 'environment.deleted'
    | 'webhook_subscription.created'
    | 'webhook_subscription.deleted'
    | 'webhook_subscription.target_url_changed'
    | 'webhook_subscription.enabled'
    | 'webhook_subscription.disabled'
    | 'webhook_subscription.events.updated'
    | 'webhook_subscription.phone_numbers.updated'
    | 'webhook_subscription.routing_headers_set'
    | 'webhook_subscription.routing_headers_cleared'
    | 'team_member.added'
    | 'team_member.signed_in'
    | 'team_member.signed_out'
    | 'message.sent'
    | 'message.received'
    | 'message.read'
    | 'message.delivered'
    | 'message.failed'
    | 'message.edited'
    | 'reaction.added'
    | 'reaction.removed'
    | 'poll.received'
    | 'poll.failed'
    | 'poll.sent'
    | 'poll.delivered'
    | 'poll.read'
    | 'poll.updated'
    | 'poll.vote.added'
    | 'poll.vote.removed'
    | 'poll.reaction.added'
    | 'participant.added'
    | 'participant.removed'
    | 'chat.created'
    | 'chat.group_name_updated'
    | 'chat.group_icon_updated'
    | 'chat.group_name_update_failed'
    | 'chat.group_icon_update_failed'
    | 'chat.background_updated'
    | 'chat.background_update_failed'
    | 'chat.typing_indicator.started'
    | 'chat.typing_indicator.stopped'
    | 'phone_number.status_updated'
    | 'phone_number.assigned'
    | 'phone_number.released'
    | 'phone_number.line_type_updated'
    | 'contact_card.received'
    | 'location.sharing.started'
    | 'location.sharing.stopped'
    | 'payment.succeeded'
    | 'payment.canceled'
    | 'payment.expired'
    | 'payment.declined'
    | 'payment.authorized'
    | 'connection.created'
    | 'connection.revoked';

  /**
   * Partner identifier. Present on all webhooks for cross-referencing.
   */
  partner_id: string;

  /**
   * Trace ID for debugging and correlation across systems.
   */
  trace_id: string;

  /**
   * Date-based webhook payload version. Determined by the `?version=` query
   * parameter in your webhook subscription URL. If no version parameter is
   * specified, defaults based on subscription creation date.
   */
  webhook_version: string;
}

export namespace TeamMemberSignedOutWebhookEvent {
  /**
   * A change on your account, the same change shown on your Activity page. Every
   * event carries `summary`, `occurred_at`, `actor` and `origin`. The object fields
   * (`api_token`, `webhook_subscription`, `environment`, `contact_card`,
   * `phone_number`, `team_member`) identify what changed; on update events `change`
   * describes the transition. Created and deleted events carry only the object that
   * was created or deleted. Fields are absent when they don't apply; `null` appears
   * only inside `change`.
   */
  export interface Data {
    /**
     * Who made the change. `team_member` carries the member's id, name and email;
     * other types carry no identity. `system` is a change made by Linq, matching
     * "System" on your Activity page. `unknown` means the actor could not be
     * identified.
     */
    actor: Data.Actor;

    /**
     * When the change happened.
     */
    occurred_at: string;

    /**
     * Where the change was made.
     */
    origin: 'dashboard' | 'api' | 'linq';

    /**
     * Human-readable label, identical to the Activity page. For display only; the
     * wording may change without a new webhook version.
     */
    summary: string;

    /**
     * The API token that changed.
     */
    api_token?: Data.APIToken;

    /**
     * The transition an update event describes: `from` is the value before and `to`
     * the value after. Present only on update events (`*.updated`, `*.renamed`,
     * `*_changed`, `api_token.expiry_scheduled`, `environment.line_moved`,
     * `webhook_subscription.routing_headers_*`); created, deleted, enabled, disabled,
     * expired and activated events never carry it. `null` means none: `to: null` means
     * cleared and `from: null` means first set. The value type depends on the event
     * and is given in each event's description. `contact_card.updated` uses
     * `first_name`, `last_name` and `image_url` instead of `from` and `to`, each
     * present only when that field changed.
     */
    change?: Data.Change;

    /**
     * The contact card that changed.
     */
    contact_card?: Data.ContactCard;

    /**
     * An environment, identified by name. Production is
     * `{"name": "Production", "type": "environment"}`; a named environment you created
     * (e.g. "Staging") looks the same shape, just with its own name.
     */
    environment?: Data.Environment;

    /**
     * Lines moved to Production when an environment was deleted.
     */
    lines_moved_to_production?: number;

    /**
     * How the team member signed in. `code` is a one-time code sent by email or text.
     * Only on `team_member.signed_in`.
     */
    method?: 'code' | 'sso' | 'google' | 'apple' | 'linkedin';

    /**
     * The line the change is about, in E.164 format.
     */
    phone_number?: string;

    /**
     * The team member the event is about.
     */
    team_member?: Data.TeamMember;

    /**
     * API tokens revoked when an environment was deleted.
     */
    tokens_revoked?: number;

    /**
     * The webhook subscription that changed.
     */
    webhook_subscription?: Data.WebhookSubscription;
  }

  export namespace Data {
    /**
     * Who made the change. `team_member` carries the member's id, name and email;
     * other types carry no identity. `system` is a change made by Linq, matching
     * "System" on your Activity page. `unknown` means the actor could not be
     * identified.
     */
    export interface Actor {
      type: 'team_member' | 'api' | 'system' | 'unknown';

      /**
       * Team member's user ID. Only for `team_member`.
       */
      id?: string;

      /**
       * Team member's email. Only for `team_member`.
       */
      email?: string;

      /**
       * Team member's name. Only for `team_member`.
       */
      name?: string;
    }

    /**
     * The API token that changed.
     */
    export interface APIToken {
      id: string;

      /**
       * When the token expires; null if it never does.
       */
      expires_at: string | null;

      /**
       * The token's visible prefix.
       */
      token_prefix: string;

      /**
       * Absent when the token has no name.
       */
      name?: string;
    }

    /**
     * The transition an update event describes: `from` is the value before and `to`
     * the value after. Present only on update events (`*.updated`, `*.renamed`,
     * `*_changed`, `api_token.expiry_scheduled`, `environment.line_moved`,
     * `webhook_subscription.routing_headers_*`); created, deleted, enabled, disabled,
     * expired and activated events never carry it. `null` means none: `to: null` means
     * cleared and `from: null` means first set. The value type depends on the event
     * and is given in each event's description. `contact_card.updated` uses
     * `first_name`, `last_name` and `image_url` instead of `from` and `to`, each
     * present only when that field changed.
     */
    export interface Change {
      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      first_name?: Change.FirstName;

      /**
       * The value before the change; null when there was none.
       */
      from?: unknown;

      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      image_url?: Change.ImageURL;

      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      last_name?: Change.LastName;

      /**
       * The value after the change; null when it was cleared.
       */
      to?: unknown;
    }

    export namespace Change {
      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      export interface FirstName {
        /**
         * The value before the change; null when the card had none.
         */
        from: string | null;

        /**
         * The value after the change; null when it was removed.
         */
        to: string | null;
      }

      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      export interface ImageURL {
        /**
         * The value before the change; null when the card had none.
         */
        from: string | null;

        /**
         * The value after the change; null when it was removed.
         */
        to: string | null;
      }

      /**
       * A single field's change, on `contact_card.updated`. Present only for the field
       * that changed.
       */
      export interface LastName {
        /**
         * The value before the change; null when the card had none.
         */
        from: string | null;

        /**
         * The value after the change; null when it was removed.
         */
        to: string | null;
      }
    }

    /**
     * The contact card that changed.
     */
    export interface ContactCard {
      id: string;

      first_name: string;

      /**
       * Null when the card has no photo.
       */
      image_url: string | null;

      /**
       * Null when the card has no last name.
       */
      last_name: string | null;
    }

    /**
     * An environment, identified by name. Production is
     * `{"name": "Production", "type": "environment"}`; a named environment you created
     * (e.g. "Staging") looks the same shape, just with its own name.
     */
    export interface Environment {
      name: string;

      type: 'environment';
    }

    /**
     * The team member the event is about.
     */
    export interface TeamMember {
      /**
       * The team member's user ID.
       */
      id: string;

      /**
       * Absent when the member has no name.
       */
      name?: string;

      /**
       * Role the member joined with. Only on `team_member.added`.
       */
      role?: 'admin' | 'manager' | 'member';
    }

    /**
     * The webhook subscription that changed.
     */
    export interface WebhookSubscription {
      id: string;

      /**
       * Event types it listens for. Only on `webhook_subscription.created`.
       */
      events?: Array<string>;

      /**
       * Sent without credentials, query string or fragment.
       */
      target_url?: string;
    }
  }
}

export interface CallVoiceInitiatedWebhookEvent {
  /**
   * API version for the webhook payload format
   */
  api_version: string;

  /**
   * When the event was created
   */
  created_at: string;

  data: CallVoiceInitiatedWebhookEvent.Data;

  /**
   * Unique identifier for this event (for deduplication)
   */
  event_id: string;

  event_type:
    | 'call_voice.initiated'
    | 'call_voice.ringing'
    | 'call_voice.answered'
    | 'call_voice.ended'
    | 'call_voice.failed'
    | 'call_voice.declined'
    | 'call_voice.no_answer'
    | 'message.sent'
    | 'message.received'
    | 'message.read'
    | 'message.delivered'
    | 'message.failed'
    | 'message.edited'
    | 'reaction.added'
    | 'reaction.removed'
    | 'poll.received'
    | 'poll.failed'
    | 'poll.sent'
    | 'poll.delivered'
    | 'poll.read'
    | 'poll.updated'
    | 'poll.vote.added'
    | 'poll.vote.removed'
    | 'poll.reaction.added'
    | 'participant.added'
    | 'participant.removed'
    | 'chat.created'
    | 'chat.group_name_updated'
    | 'chat.group_icon_updated'
    | 'chat.group_name_update_failed'
    | 'chat.group_icon_update_failed'
    | 'chat.background_updated'
    | 'chat.background_update_failed'
    | 'chat.typing_indicator.started'
    | 'chat.typing_indicator.stopped'
    | 'phone_number.status_updated'
    | 'phone_number.assigned'
    | 'phone_number.released'
    | 'phone_number.line_type_updated'
    | 'contact_card.received'
    | 'location.sharing.started'
    | 'location.sharing.stopped'
    | 'payment.succeeded'
    | 'payment.canceled'
    | 'payment.expired'
    | 'payment.declined'
    | 'payment.authorized'
    | 'connection.created'
    | 'connection.revoked'
    | 'zero_day_retention.updated'
    | 'phone_number.forwarding_updated'
    | 'environment.line_moved'
    | 'contact_card.created'
    | 'contact_card.updated'
    | 'contact_card.deleted'
    | 'api_token.created'
    | 'api_token.renamed'
    | 'api_token.expiry_scheduled'
    | 'api_token.expired'
    | 'api_token.activated'
    | 'api_token.deleted'
    | 'environment.created'
    | 'environment.renamed'
    | 'environment.deleted'
    | 'webhook_subscription.created'
    | 'webhook_subscription.deleted'
    | 'webhook_subscription.target_url_changed'
    | 'webhook_subscription.enabled'
    | 'webhook_subscription.disabled'
    | 'webhook_subscription.events.updated'
    | 'webhook_subscription.phone_numbers.updated'
    | 'webhook_subscription.routing_headers_set'
    | 'webhook_subscription.routing_headers_cleared'
    | 'team_member.added'
    | 'team_member.signed_in'
    | 'team_member.signed_out';

  /**
   * Partner identifier. Present on all webhooks for cross-referencing.
   */
  partner_id: string;

  /**
   * Trace ID for debugging and correlation across systems.
   */
  trace_id: string;

  /**
   * Date-based webhook payload version. Determined by the `?version=` query
   * parameter in your webhook subscription URL. If no version parameter is
   * specified, defaults based on subscription creation date.
   */
  webhook_version: string;
}

export namespace CallVoiceInitiatedWebhookEvent {
  export interface Data {
    /**
     * Carrier voice call ID
     */
    id: string;

    direction: 'inbound';

    /**
     * External caller, E.164
     */
    from: string;

    /**
     * Terminal call outcome. Null on progress events (initiated/ringing/answered); set
     * once the call ends.
     */
    status: 'completed' | 'busy' | 'no_answer' | 'failed' | 'canceled' | null;

    /**
     * Your line that was called, E.164
     */
    to: string;

    ended_at?: string | null;

    started_at?: string | null;
  }
}

export interface CallVoiceRingingWebhookEvent {
  /**
   * API version for the webhook payload format
   */
  api_version: string;

  /**
   * When the event was created
   */
  created_at: string;

  data: CallVoiceRingingWebhookEvent.Data;

  /**
   * Unique identifier for this event (for deduplication)
   */
  event_id: string;

  event_type:
    | 'call_voice.initiated'
    | 'call_voice.ringing'
    | 'call_voice.answered'
    | 'call_voice.ended'
    | 'call_voice.failed'
    | 'call_voice.declined'
    | 'call_voice.no_answer'
    | 'message.sent'
    | 'message.received'
    | 'message.read'
    | 'message.delivered'
    | 'message.failed'
    | 'message.edited'
    | 'reaction.added'
    | 'reaction.removed'
    | 'poll.received'
    | 'poll.failed'
    | 'poll.sent'
    | 'poll.delivered'
    | 'poll.read'
    | 'poll.updated'
    | 'poll.vote.added'
    | 'poll.vote.removed'
    | 'poll.reaction.added'
    | 'participant.added'
    | 'participant.removed'
    | 'chat.created'
    | 'chat.group_name_updated'
    | 'chat.group_icon_updated'
    | 'chat.group_name_update_failed'
    | 'chat.group_icon_update_failed'
    | 'chat.background_updated'
    | 'chat.background_update_failed'
    | 'chat.typing_indicator.started'
    | 'chat.typing_indicator.stopped'
    | 'phone_number.status_updated'
    | 'phone_number.assigned'
    | 'phone_number.released'
    | 'phone_number.line_type_updated'
    | 'contact_card.received'
    | 'location.sharing.started'
    | 'location.sharing.stopped'
    | 'payment.succeeded'
    | 'payment.canceled'
    | 'payment.expired'
    | 'payment.declined'
    | 'payment.authorized'
    | 'connection.created'
    | 'connection.revoked'
    | 'zero_day_retention.updated'
    | 'phone_number.forwarding_updated'
    | 'environment.line_moved'
    | 'contact_card.created'
    | 'contact_card.updated'
    | 'contact_card.deleted'
    | 'api_token.created'
    | 'api_token.renamed'
    | 'api_token.expiry_scheduled'
    | 'api_token.expired'
    | 'api_token.activated'
    | 'api_token.deleted'
    | 'environment.created'
    | 'environment.renamed'
    | 'environment.deleted'
    | 'webhook_subscription.created'
    | 'webhook_subscription.deleted'
    | 'webhook_subscription.target_url_changed'
    | 'webhook_subscription.enabled'
    | 'webhook_subscription.disabled'
    | 'webhook_subscription.events.updated'
    | 'webhook_subscription.phone_numbers.updated'
    | 'webhook_subscription.routing_headers_set'
    | 'webhook_subscription.routing_headers_cleared'
    | 'team_member.added'
    | 'team_member.signed_in'
    | 'team_member.signed_out';

  /**
   * Partner identifier. Present on all webhooks for cross-referencing.
   */
  partner_id: string;

  /**
   * Trace ID for debugging and correlation across systems.
   */
  trace_id: string;

  /**
   * Date-based webhook payload version. Determined by the `?version=` query
   * parameter in your webhook subscription URL. If no version parameter is
   * specified, defaults based on subscription creation date.
   */
  webhook_version: string;
}

export namespace CallVoiceRingingWebhookEvent {
  export interface Data {
    /**
     * Carrier voice call ID
     */
    id: string;

    direction: 'inbound';

    /**
     * External caller, E.164
     */
    from: string;

    /**
     * Terminal call outcome. Null on progress events (initiated/ringing/answered); set
     * once the call ends.
     */
    status: 'completed' | 'busy' | 'no_answer' | 'failed' | 'canceled' | null;

    /**
     * Your line that was called, E.164
     */
    to: string;

    ended_at?: string | null;

    started_at?: string | null;
  }
}

export interface CallVoiceAnsweredWebhookEvent {
  /**
   * API version for the webhook payload format
   */
  api_version: string;

  /**
   * When the event was created
   */
  created_at: string;

  data: CallVoiceAnsweredWebhookEvent.Data;

  /**
   * Unique identifier for this event (for deduplication)
   */
  event_id: string;

  event_type:
    | 'call_voice.initiated'
    | 'call_voice.ringing'
    | 'call_voice.answered'
    | 'call_voice.ended'
    | 'call_voice.failed'
    | 'call_voice.declined'
    | 'call_voice.no_answer'
    | 'message.sent'
    | 'message.received'
    | 'message.read'
    | 'message.delivered'
    | 'message.failed'
    | 'message.edited'
    | 'reaction.added'
    | 'reaction.removed'
    | 'poll.received'
    | 'poll.failed'
    | 'poll.sent'
    | 'poll.delivered'
    | 'poll.read'
    | 'poll.updated'
    | 'poll.vote.added'
    | 'poll.vote.removed'
    | 'poll.reaction.added'
    | 'participant.added'
    | 'participant.removed'
    | 'chat.created'
    | 'chat.group_name_updated'
    | 'chat.group_icon_updated'
    | 'chat.group_name_update_failed'
    | 'chat.group_icon_update_failed'
    | 'chat.background_updated'
    | 'chat.background_update_failed'
    | 'chat.typing_indicator.started'
    | 'chat.typing_indicator.stopped'
    | 'phone_number.status_updated'
    | 'phone_number.assigned'
    | 'phone_number.released'
    | 'phone_number.line_type_updated'
    | 'contact_card.received'
    | 'location.sharing.started'
    | 'location.sharing.stopped'
    | 'payment.succeeded'
    | 'payment.canceled'
    | 'payment.expired'
    | 'payment.declined'
    | 'payment.authorized'
    | 'connection.created'
    | 'connection.revoked'
    | 'zero_day_retention.updated'
    | 'phone_number.forwarding_updated'
    | 'environment.line_moved'
    | 'contact_card.created'
    | 'contact_card.updated'
    | 'contact_card.deleted'
    | 'api_token.created'
    | 'api_token.renamed'
    | 'api_token.expiry_scheduled'
    | 'api_token.expired'
    | 'api_token.activated'
    | 'api_token.deleted'
    | 'environment.created'
    | 'environment.renamed'
    | 'environment.deleted'
    | 'webhook_subscription.created'
    | 'webhook_subscription.deleted'
    | 'webhook_subscription.target_url_changed'
    | 'webhook_subscription.enabled'
    | 'webhook_subscription.disabled'
    | 'webhook_subscription.events.updated'
    | 'webhook_subscription.phone_numbers.updated'
    | 'webhook_subscription.routing_headers_set'
    | 'webhook_subscription.routing_headers_cleared'
    | 'team_member.added'
    | 'team_member.signed_in'
    | 'team_member.signed_out';

  /**
   * Partner identifier. Present on all webhooks for cross-referencing.
   */
  partner_id: string;

  /**
   * Trace ID for debugging and correlation across systems.
   */
  trace_id: string;

  /**
   * Date-based webhook payload version. Determined by the `?version=` query
   * parameter in your webhook subscription URL. If no version parameter is
   * specified, defaults based on subscription creation date.
   */
  webhook_version: string;
}

export namespace CallVoiceAnsweredWebhookEvent {
  export interface Data {
    /**
     * Carrier voice call ID
     */
    id: string;

    direction: 'inbound';

    /**
     * External caller, E.164
     */
    from: string;

    /**
     * Terminal call outcome. Null on progress events (initiated/ringing/answered); set
     * once the call ends.
     */
    status: 'completed' | 'busy' | 'no_answer' | 'failed' | 'canceled' | null;

    /**
     * Your line that was called, E.164
     */
    to: string;

    ended_at?: string | null;

    started_at?: string | null;
  }
}

export interface CallVoiceEndedWebhookEvent {
  /**
   * API version for the webhook payload format
   */
  api_version: string;

  /**
   * When the event was created
   */
  created_at: string;

  data: CallVoiceEndedWebhookEvent.Data;

  /**
   * Unique identifier for this event (for deduplication)
   */
  event_id: string;

  event_type:
    | 'call_voice.initiated'
    | 'call_voice.ringing'
    | 'call_voice.answered'
    | 'call_voice.ended'
    | 'call_voice.failed'
    | 'call_voice.declined'
    | 'call_voice.no_answer'
    | 'message.sent'
    | 'message.received'
    | 'message.read'
    | 'message.delivered'
    | 'message.failed'
    | 'message.edited'
    | 'reaction.added'
    | 'reaction.removed'
    | 'poll.received'
    | 'poll.failed'
    | 'poll.sent'
    | 'poll.delivered'
    | 'poll.read'
    | 'poll.updated'
    | 'poll.vote.added'
    | 'poll.vote.removed'
    | 'poll.reaction.added'
    | 'participant.added'
    | 'participant.removed'
    | 'chat.created'
    | 'chat.group_name_updated'
    | 'chat.group_icon_updated'
    | 'chat.group_name_update_failed'
    | 'chat.group_icon_update_failed'
    | 'chat.background_updated'
    | 'chat.background_update_failed'
    | 'chat.typing_indicator.started'
    | 'chat.typing_indicator.stopped'
    | 'phone_number.status_updated'
    | 'phone_number.assigned'
    | 'phone_number.released'
    | 'phone_number.line_type_updated'
    | 'contact_card.received'
    | 'location.sharing.started'
    | 'location.sharing.stopped'
    | 'payment.succeeded'
    | 'payment.canceled'
    | 'payment.expired'
    | 'payment.declined'
    | 'payment.authorized'
    | 'connection.created'
    | 'connection.revoked'
    | 'zero_day_retention.updated'
    | 'phone_number.forwarding_updated'
    | 'environment.line_moved'
    | 'contact_card.created'
    | 'contact_card.updated'
    | 'contact_card.deleted'
    | 'api_token.created'
    | 'api_token.renamed'
    | 'api_token.expiry_scheduled'
    | 'api_token.expired'
    | 'api_token.activated'
    | 'api_token.deleted'
    | 'environment.created'
    | 'environment.renamed'
    | 'environment.deleted'
    | 'webhook_subscription.created'
    | 'webhook_subscription.deleted'
    | 'webhook_subscription.target_url_changed'
    | 'webhook_subscription.enabled'
    | 'webhook_subscription.disabled'
    | 'webhook_subscription.events.updated'
    | 'webhook_subscription.phone_numbers.updated'
    | 'webhook_subscription.routing_headers_set'
    | 'webhook_subscription.routing_headers_cleared'
    | 'team_member.added'
    | 'team_member.signed_in'
    | 'team_member.signed_out';

  /**
   * Partner identifier. Present on all webhooks for cross-referencing.
   */
  partner_id: string;

  /**
   * Trace ID for debugging and correlation across systems.
   */
  trace_id: string;

  /**
   * Date-based webhook payload version. Determined by the `?version=` query
   * parameter in your webhook subscription URL. If no version parameter is
   * specified, defaults based on subscription creation date.
   */
  webhook_version: string;
}

export namespace CallVoiceEndedWebhookEvent {
  export interface Data {
    /**
     * Carrier voice call ID
     */
    id: string;

    direction: 'inbound';

    /**
     * External caller, E.164
     */
    from: string;

    /**
     * Terminal call outcome. Null on progress events (initiated/ringing/answered); set
     * once the call ends.
     */
    status: 'completed' | 'busy' | 'no_answer' | 'failed' | 'canceled' | null;

    /**
     * Your line that was called, E.164
     */
    to: string;

    ended_at?: string | null;

    started_at?: string | null;
  }
}

export interface CallVoiceFailedWebhookEvent {
  /**
   * API version for the webhook payload format
   */
  api_version: string;

  /**
   * When the event was created
   */
  created_at: string;

  data: CallVoiceFailedWebhookEvent.Data;

  /**
   * Unique identifier for this event (for deduplication)
   */
  event_id: string;

  event_type:
    | 'call_voice.initiated'
    | 'call_voice.ringing'
    | 'call_voice.answered'
    | 'call_voice.ended'
    | 'call_voice.failed'
    | 'call_voice.declined'
    | 'call_voice.no_answer'
    | 'message.sent'
    | 'message.received'
    | 'message.read'
    | 'message.delivered'
    | 'message.failed'
    | 'message.edited'
    | 'reaction.added'
    | 'reaction.removed'
    | 'poll.received'
    | 'poll.failed'
    | 'poll.sent'
    | 'poll.delivered'
    | 'poll.read'
    | 'poll.updated'
    | 'poll.vote.added'
    | 'poll.vote.removed'
    | 'poll.reaction.added'
    | 'participant.added'
    | 'participant.removed'
    | 'chat.created'
    | 'chat.group_name_updated'
    | 'chat.group_icon_updated'
    | 'chat.group_name_update_failed'
    | 'chat.group_icon_update_failed'
    | 'chat.background_updated'
    | 'chat.background_update_failed'
    | 'chat.typing_indicator.started'
    | 'chat.typing_indicator.stopped'
    | 'phone_number.status_updated'
    | 'phone_number.assigned'
    | 'phone_number.released'
    | 'phone_number.line_type_updated'
    | 'contact_card.received'
    | 'location.sharing.started'
    | 'location.sharing.stopped'
    | 'payment.succeeded'
    | 'payment.canceled'
    | 'payment.expired'
    | 'payment.declined'
    | 'payment.authorized'
    | 'connection.created'
    | 'connection.revoked'
    | 'zero_day_retention.updated'
    | 'phone_number.forwarding_updated'
    | 'environment.line_moved'
    | 'contact_card.created'
    | 'contact_card.updated'
    | 'contact_card.deleted'
    | 'api_token.created'
    | 'api_token.renamed'
    | 'api_token.expiry_scheduled'
    | 'api_token.expired'
    | 'api_token.activated'
    | 'api_token.deleted'
    | 'environment.created'
    | 'environment.renamed'
    | 'environment.deleted'
    | 'webhook_subscription.created'
    | 'webhook_subscription.deleted'
    | 'webhook_subscription.target_url_changed'
    | 'webhook_subscription.enabled'
    | 'webhook_subscription.disabled'
    | 'webhook_subscription.events.updated'
    | 'webhook_subscription.phone_numbers.updated'
    | 'webhook_subscription.routing_headers_set'
    | 'webhook_subscription.routing_headers_cleared'
    | 'team_member.added'
    | 'team_member.signed_in'
    | 'team_member.signed_out';

  /**
   * Partner identifier. Present on all webhooks for cross-referencing.
   */
  partner_id: string;

  /**
   * Trace ID for debugging and correlation across systems.
   */
  trace_id: string;

  /**
   * Date-based webhook payload version. Determined by the `?version=` query
   * parameter in your webhook subscription URL. If no version parameter is
   * specified, defaults based on subscription creation date.
   */
  webhook_version: string;
}

export namespace CallVoiceFailedWebhookEvent {
  export interface Data {
    /**
     * Carrier voice call ID
     */
    id: string;

    direction: 'inbound';

    /**
     * External caller, E.164
     */
    from: string;

    /**
     * Terminal call outcome. Null on progress events (initiated/ringing/answered); set
     * once the call ends.
     */
    status: 'completed' | 'busy' | 'no_answer' | 'failed' | 'canceled' | null;

    /**
     * Your line that was called, E.164
     */
    to: string;

    ended_at?: string | null;

    started_at?: string | null;
  }
}

export interface CallVoiceDeclinedWebhookEvent {
  /**
   * API version for the webhook payload format
   */
  api_version: string;

  /**
   * When the event was created
   */
  created_at: string;

  data: CallVoiceDeclinedWebhookEvent.Data;

  /**
   * Unique identifier for this event (for deduplication)
   */
  event_id: string;

  event_type:
    | 'call_voice.initiated'
    | 'call_voice.ringing'
    | 'call_voice.answered'
    | 'call_voice.ended'
    | 'call_voice.failed'
    | 'call_voice.declined'
    | 'call_voice.no_answer'
    | 'message.sent'
    | 'message.received'
    | 'message.read'
    | 'message.delivered'
    | 'message.failed'
    | 'message.edited'
    | 'reaction.added'
    | 'reaction.removed'
    | 'poll.received'
    | 'poll.failed'
    | 'poll.sent'
    | 'poll.delivered'
    | 'poll.read'
    | 'poll.updated'
    | 'poll.vote.added'
    | 'poll.vote.removed'
    | 'poll.reaction.added'
    | 'participant.added'
    | 'participant.removed'
    | 'chat.created'
    | 'chat.group_name_updated'
    | 'chat.group_icon_updated'
    | 'chat.group_name_update_failed'
    | 'chat.group_icon_update_failed'
    | 'chat.background_updated'
    | 'chat.background_update_failed'
    | 'chat.typing_indicator.started'
    | 'chat.typing_indicator.stopped'
    | 'phone_number.status_updated'
    | 'phone_number.assigned'
    | 'phone_number.released'
    | 'phone_number.line_type_updated'
    | 'contact_card.received'
    | 'location.sharing.started'
    | 'location.sharing.stopped'
    | 'payment.succeeded'
    | 'payment.canceled'
    | 'payment.expired'
    | 'payment.declined'
    | 'payment.authorized'
    | 'connection.created'
    | 'connection.revoked'
    | 'zero_day_retention.updated'
    | 'phone_number.forwarding_updated'
    | 'environment.line_moved'
    | 'contact_card.created'
    | 'contact_card.updated'
    | 'contact_card.deleted'
    | 'api_token.created'
    | 'api_token.renamed'
    | 'api_token.expiry_scheduled'
    | 'api_token.expired'
    | 'api_token.activated'
    | 'api_token.deleted'
    | 'environment.created'
    | 'environment.renamed'
    | 'environment.deleted'
    | 'webhook_subscription.created'
    | 'webhook_subscription.deleted'
    | 'webhook_subscription.target_url_changed'
    | 'webhook_subscription.enabled'
    | 'webhook_subscription.disabled'
    | 'webhook_subscription.events.updated'
    | 'webhook_subscription.phone_numbers.updated'
    | 'webhook_subscription.routing_headers_set'
    | 'webhook_subscription.routing_headers_cleared'
    | 'team_member.added'
    | 'team_member.signed_in'
    | 'team_member.signed_out';

  /**
   * Partner identifier. Present on all webhooks for cross-referencing.
   */
  partner_id: string;

  /**
   * Trace ID for debugging and correlation across systems.
   */
  trace_id: string;

  /**
   * Date-based webhook payload version. Determined by the `?version=` query
   * parameter in your webhook subscription URL. If no version parameter is
   * specified, defaults based on subscription creation date.
   */
  webhook_version: string;
}

export namespace CallVoiceDeclinedWebhookEvent {
  export interface Data {
    /**
     * Carrier voice call ID
     */
    id: string;

    direction: 'inbound';

    /**
     * External caller, E.164
     */
    from: string;

    /**
     * Terminal call outcome. Null on progress events (initiated/ringing/answered); set
     * once the call ends.
     */
    status: 'completed' | 'busy' | 'no_answer' | 'failed' | 'canceled' | null;

    /**
     * Your line that was called, E.164
     */
    to: string;

    ended_at?: string | null;

    started_at?: string | null;
  }
}

export interface CallVoiceNoAnswerWebhookEvent {
  /**
   * API version for the webhook payload format
   */
  api_version: string;

  /**
   * When the event was created
   */
  created_at: string;

  data: CallVoiceNoAnswerWebhookEvent.Data;

  /**
   * Unique identifier for this event (for deduplication)
   */
  event_id: string;

  event_type:
    | 'call_voice.initiated'
    | 'call_voice.ringing'
    | 'call_voice.answered'
    | 'call_voice.ended'
    | 'call_voice.failed'
    | 'call_voice.declined'
    | 'call_voice.no_answer'
    | 'message.sent'
    | 'message.received'
    | 'message.read'
    | 'message.delivered'
    | 'message.failed'
    | 'message.edited'
    | 'reaction.added'
    | 'reaction.removed'
    | 'poll.received'
    | 'poll.failed'
    | 'poll.sent'
    | 'poll.delivered'
    | 'poll.read'
    | 'poll.updated'
    | 'poll.vote.added'
    | 'poll.vote.removed'
    | 'poll.reaction.added'
    | 'participant.added'
    | 'participant.removed'
    | 'chat.created'
    | 'chat.group_name_updated'
    | 'chat.group_icon_updated'
    | 'chat.group_name_update_failed'
    | 'chat.group_icon_update_failed'
    | 'chat.background_updated'
    | 'chat.background_update_failed'
    | 'chat.typing_indicator.started'
    | 'chat.typing_indicator.stopped'
    | 'phone_number.status_updated'
    | 'phone_number.assigned'
    | 'phone_number.released'
    | 'phone_number.line_type_updated'
    | 'contact_card.received'
    | 'location.sharing.started'
    | 'location.sharing.stopped'
    | 'payment.succeeded'
    | 'payment.canceled'
    | 'payment.expired'
    | 'payment.declined'
    | 'payment.authorized'
    | 'connection.created'
    | 'connection.revoked'
    | 'zero_day_retention.updated'
    | 'phone_number.forwarding_updated'
    | 'environment.line_moved'
    | 'contact_card.created'
    | 'contact_card.updated'
    | 'contact_card.deleted'
    | 'api_token.created'
    | 'api_token.renamed'
    | 'api_token.expiry_scheduled'
    | 'api_token.expired'
    | 'api_token.activated'
    | 'api_token.deleted'
    | 'environment.created'
    | 'environment.renamed'
    | 'environment.deleted'
    | 'webhook_subscription.created'
    | 'webhook_subscription.deleted'
    | 'webhook_subscription.target_url_changed'
    | 'webhook_subscription.enabled'
    | 'webhook_subscription.disabled'
    | 'webhook_subscription.events.updated'
    | 'webhook_subscription.phone_numbers.updated'
    | 'webhook_subscription.routing_headers_set'
    | 'webhook_subscription.routing_headers_cleared'
    | 'team_member.added'
    | 'team_member.signed_in'
    | 'team_member.signed_out';

  /**
   * Partner identifier. Present on all webhooks for cross-referencing.
   */
  partner_id: string;

  /**
   * Trace ID for debugging and correlation across systems.
   */
  trace_id: string;

  /**
   * Date-based webhook payload version. Determined by the `?version=` query
   * parameter in your webhook subscription URL. If no version parameter is
   * specified, defaults based on subscription creation date.
   */
  webhook_version: string;
}

export namespace CallVoiceNoAnswerWebhookEvent {
  export interface Data {
    /**
     * Carrier voice call ID
     */
    id: string;

    direction: 'inbound';

    /**
     * External caller, E.164
     */
    from: string;

    /**
     * Terminal call outcome. Null on progress events (initiated/ringing/answered); set
     * once the call ends.
     */
    status: 'completed' | 'busy' | 'no_answer' | 'failed' | 'canceled' | null;

    /**
     * Your line that was called, E.164
     */
    to: string;

    ended_at?: string | null;

    started_at?: string | null;
  }
}

/**
 * Complete webhook payload for message.sent events (2026-02-03 format)
 */
export type UnwrapWebhookEvent =
  | MessageSentWebhookEvent
  | MessageReceivedWebhookEvent
  | MessageReadWebhookEvent
  | MessageDeliveredWebhookEvent
  | MessageFailedWebhookEvent
  | MessageEditedWebhookEvent
  | ReactionAddedWebhookEvent
  | ReactionRemovedWebhookEvent
  | PollReceivedWebhookEvent
  | PollSentWebhookEvent
  | PollDeliveredWebhookEvent
  | PollReadWebhookEvent
  | PollUpdatedWebhookEvent
  | PollFailedWebhookEvent
  | PollVoteAddedWebhookEvent
  | PollVoteRemovedWebhookEvent
  | PollReactionAddedWebhookEvent
  | ParticipantAddedWebhookEvent
  | ParticipantRemovedWebhookEvent
  | ChatCreatedWebhookEvent
  | ChatGroupNameUpdatedWebhookEvent
  | ChatGroupIconUpdatedWebhookEvent
  | ChatGroupNameUpdateFailedWebhookEvent
  | ChatGroupIconUpdateFailedWebhookEvent
  | ChatTypingIndicatorStartedWebhookEvent
  | ChatTypingIndicatorStoppedWebhookEvent
  | ChatBackgroundUpdatedWebhookEvent
  | ChatBackgroundUpdateFailedWebhookEvent
  | ContactCardReceivedWebhookEvent
  | PhoneNumberStatusUpdatedWebhookEvent
  | PhoneNumberAssignedWebhookEvent
  | PhoneNumberReleasedWebhookEvent
  | PhoneNumberLineTypeUpdatedWebhookEvent
  | ConnectionCreatedWebhookEvent
  | ConnectionRevokedWebhookEvent
  | LocationSharingStartedWebhookEvent
  | LocationSharingStoppedWebhookEvent
  | PaymentAuthorizedWebhookEvent
  | PaymentCanceledWebhookEvent
  | PaymentDeclinedWebhookEvent
  | PaymentExpiredWebhookEvent
  | PaymentSucceededWebhookEvent
  | ZeroDayRetentionUpdatedWebhookEvent
  | PhoneNumberForwardingUpdatedWebhookEvent
  | EnvironmentLineMovedWebhookEvent
  | ContactCardCreatedWebhookEvent
  | ContactCardUpdatedWebhookEvent
  | ContactCardDeletedWebhookEvent
  | APITokenCreatedWebhookEvent
  | APITokenRenamedWebhookEvent
  | APITokenExpiryScheduledWebhookEvent
  | APITokenExpiredWebhookEvent
  | APITokenActivatedWebhookEvent
  | APITokenDeletedWebhookEvent
  | EnvironmentCreatedWebhookEvent
  | EnvironmentRenamedWebhookEvent
  | EnvironmentDeletedWebhookEvent
  | WebhookSubscriptionCreatedWebhookEvent
  | WebhookSubscriptionDeletedWebhookEvent
  | WebhookSubscriptionTargetURLChangedWebhookEvent
  | WebhookSubscriptionEnabledWebhookEvent
  | WebhookSubscriptionDisabledWebhookEvent
  | WebhookSubscriptionEventsUpdatedWebhookEvent
  | WebhookSubscriptionPhoneNumbersUpdatedWebhookEvent
  | WebhookSubscriptionRoutingHeadersSetWebhookEvent
  | WebhookSubscriptionRoutingHeadersClearedWebhookEvent
  | TeamMemberAddedWebhookEvent
  | TeamMemberSignedInWebhookEvent
  | TeamMemberSignedOutWebhookEvent
  | CallVoiceInitiatedWebhookEvent
  | CallVoiceRingingWebhookEvent
  | CallVoiceAnsweredWebhookEvent
  | CallVoiceEndedWebhookEvent
  | CallVoiceFailedWebhookEvent
  | CallVoiceDeclinedWebhookEvent
  | CallVoiceNoAnswerWebhookEvent;

export declare namespace Webhooks {
  export {
    type MessageEventV2 as MessageEventV2,
    type MessagePayload as MessagePayload,
    type ReactionEventBase as ReactionEventBase,
    type SchemasMediaPartResponse as SchemasMediaPartResponse,
    type SchemasMessageEffect as SchemasMessageEffect,
    type SchemasTextPartResponse as SchemasTextPartResponse,
    type MessageSentWebhookEvent as MessageSentWebhookEvent,
    type MessageReceivedWebhookEvent as MessageReceivedWebhookEvent,
    type MessageReadWebhookEvent as MessageReadWebhookEvent,
    type MessageDeliveredWebhookEvent as MessageDeliveredWebhookEvent,
    type MessageFailedWebhookEvent as MessageFailedWebhookEvent,
    type MessageEditedWebhookEvent as MessageEditedWebhookEvent,
    type ReactionAddedWebhookEvent as ReactionAddedWebhookEvent,
    type ReactionRemovedWebhookEvent as ReactionRemovedWebhookEvent,
    type PollReceivedWebhookEvent as PollReceivedWebhookEvent,
    type PollSentWebhookEvent as PollSentWebhookEvent,
    type PollDeliveredWebhookEvent as PollDeliveredWebhookEvent,
    type PollReadWebhookEvent as PollReadWebhookEvent,
    type PollUpdatedWebhookEvent as PollUpdatedWebhookEvent,
    type PollFailedWebhookEvent as PollFailedWebhookEvent,
    type PollVoteAddedWebhookEvent as PollVoteAddedWebhookEvent,
    type PollVoteRemovedWebhookEvent as PollVoteRemovedWebhookEvent,
    type PollReactionAddedWebhookEvent as PollReactionAddedWebhookEvent,
    type ParticipantAddedWebhookEvent as ParticipantAddedWebhookEvent,
    type ParticipantRemovedWebhookEvent as ParticipantRemovedWebhookEvent,
    type ChatCreatedWebhookEvent as ChatCreatedWebhookEvent,
    type ChatGroupNameUpdatedWebhookEvent as ChatGroupNameUpdatedWebhookEvent,
    type ChatGroupIconUpdatedWebhookEvent as ChatGroupIconUpdatedWebhookEvent,
    type ChatGroupNameUpdateFailedWebhookEvent as ChatGroupNameUpdateFailedWebhookEvent,
    type ChatGroupIconUpdateFailedWebhookEvent as ChatGroupIconUpdateFailedWebhookEvent,
    type ChatTypingIndicatorStartedWebhookEvent as ChatTypingIndicatorStartedWebhookEvent,
    type ChatTypingIndicatorStoppedWebhookEvent as ChatTypingIndicatorStoppedWebhookEvent,
    type ChatBackgroundUpdatedWebhookEvent as ChatBackgroundUpdatedWebhookEvent,
    type ChatBackgroundUpdateFailedWebhookEvent as ChatBackgroundUpdateFailedWebhookEvent,
    type ContactCardReceivedWebhookEvent as ContactCardReceivedWebhookEvent,
    type PhoneNumberStatusUpdatedWebhookEvent as PhoneNumberStatusUpdatedWebhookEvent,
    type PhoneNumberAssignedWebhookEvent as PhoneNumberAssignedWebhookEvent,
    type PhoneNumberReleasedWebhookEvent as PhoneNumberReleasedWebhookEvent,
    type PhoneNumberLineTypeUpdatedWebhookEvent as PhoneNumberLineTypeUpdatedWebhookEvent,
    type ConnectionCreatedWebhookEvent as ConnectionCreatedWebhookEvent,
    type ConnectionRevokedWebhookEvent as ConnectionRevokedWebhookEvent,
    type LocationSharingStartedWebhookEvent as LocationSharingStartedWebhookEvent,
    type LocationSharingStoppedWebhookEvent as LocationSharingStoppedWebhookEvent,
    type PaymentAuthorizedWebhookEvent as PaymentAuthorizedWebhookEvent,
    type PaymentCanceledWebhookEvent as PaymentCanceledWebhookEvent,
    type PaymentDeclinedWebhookEvent as PaymentDeclinedWebhookEvent,
    type PaymentExpiredWebhookEvent as PaymentExpiredWebhookEvent,
    type PaymentSucceededWebhookEvent as PaymentSucceededWebhookEvent,
    type ZeroDayRetentionUpdatedWebhookEvent as ZeroDayRetentionUpdatedWebhookEvent,
    type PhoneNumberForwardingUpdatedWebhookEvent as PhoneNumberForwardingUpdatedWebhookEvent,
    type EnvironmentLineMovedWebhookEvent as EnvironmentLineMovedWebhookEvent,
    type ContactCardCreatedWebhookEvent as ContactCardCreatedWebhookEvent,
    type ContactCardUpdatedWebhookEvent as ContactCardUpdatedWebhookEvent,
    type ContactCardDeletedWebhookEvent as ContactCardDeletedWebhookEvent,
    type APITokenCreatedWebhookEvent as APITokenCreatedWebhookEvent,
    type APITokenRenamedWebhookEvent as APITokenRenamedWebhookEvent,
    type APITokenExpiryScheduledWebhookEvent as APITokenExpiryScheduledWebhookEvent,
    type APITokenExpiredWebhookEvent as APITokenExpiredWebhookEvent,
    type APITokenActivatedWebhookEvent as APITokenActivatedWebhookEvent,
    type APITokenDeletedWebhookEvent as APITokenDeletedWebhookEvent,
    type EnvironmentCreatedWebhookEvent as EnvironmentCreatedWebhookEvent,
    type EnvironmentRenamedWebhookEvent as EnvironmentRenamedWebhookEvent,
    type EnvironmentDeletedWebhookEvent as EnvironmentDeletedWebhookEvent,
    type WebhookSubscriptionCreatedWebhookEvent as WebhookSubscriptionCreatedWebhookEvent,
    type WebhookSubscriptionDeletedWebhookEvent as WebhookSubscriptionDeletedWebhookEvent,
    type WebhookSubscriptionTargetURLChangedWebhookEvent as WebhookSubscriptionTargetURLChangedWebhookEvent,
    type WebhookSubscriptionEnabledWebhookEvent as WebhookSubscriptionEnabledWebhookEvent,
    type WebhookSubscriptionDisabledWebhookEvent as WebhookSubscriptionDisabledWebhookEvent,
    type WebhookSubscriptionEventsUpdatedWebhookEvent as WebhookSubscriptionEventsUpdatedWebhookEvent,
    type WebhookSubscriptionPhoneNumbersUpdatedWebhookEvent as WebhookSubscriptionPhoneNumbersUpdatedWebhookEvent,
    type WebhookSubscriptionRoutingHeadersSetWebhookEvent as WebhookSubscriptionRoutingHeadersSetWebhookEvent,
    type WebhookSubscriptionRoutingHeadersClearedWebhookEvent as WebhookSubscriptionRoutingHeadersClearedWebhookEvent,
    type TeamMemberAddedWebhookEvent as TeamMemberAddedWebhookEvent,
    type TeamMemberSignedInWebhookEvent as TeamMemberSignedInWebhookEvent,
    type TeamMemberSignedOutWebhookEvent as TeamMemberSignedOutWebhookEvent,
    type CallVoiceInitiatedWebhookEvent as CallVoiceInitiatedWebhookEvent,
    type CallVoiceRingingWebhookEvent as CallVoiceRingingWebhookEvent,
    type CallVoiceAnsweredWebhookEvent as CallVoiceAnsweredWebhookEvent,
    type CallVoiceEndedWebhookEvent as CallVoiceEndedWebhookEvent,
    type CallVoiceFailedWebhookEvent as CallVoiceFailedWebhookEvent,
    type CallVoiceDeclinedWebhookEvent as CallVoiceDeclinedWebhookEvent,
    type CallVoiceNoAnswerWebhookEvent as CallVoiceNoAnswerWebhookEvent,
    type UnwrapWebhookEvent as UnwrapWebhookEvent,
  };
}
