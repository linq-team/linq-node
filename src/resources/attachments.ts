// File generated from our OpenAPI spec by Stainless. See CONTRIBUTING.md for details.

import { APIResource } from '../core/resource';
import { APIPromise } from '../core/api-promise';
import { buildHeaders } from '../internal/headers';
import { RequestOptions } from '../internal/request-options';
import { path } from '../internal/utils/path';

/**
 * Send files (images, videos, documents, audio) with messages by providing a URL in a media part.
 * Pre-uploading via `POST /v3/attachments` is **optional** and only needed for specific optimization scenarios.
 *
 * ## Sending Media via URL (up to 10MB)
 *
 * Provide a publicly accessible HTTPS URL with a [supported media type](#supported-file-types) in the `url` field of a media part.
 *
 * ```json
 * {
 *   "parts": [
 *     { "type": "media", "url": "https://your-cdn.com/images/photo.jpg" }
 *   ]
 * }
 * ```
 *
 * This works with any URL you already host — no pre-upload step required. **Maximum file size: 10MB.**
 *
 * ## Pre-Upload (required for files over 10MB)
 *
 * Use `POST /v3/attachments` when you want to:
 * - **Send files larger than 10MB** (up to 100MB) — URL-based downloads are limited to 10MB
 * - **Send the same file to many recipients** — upload once, reuse the `attachment_id` without re-downloading each time
 * - **Reduce message send latency** — the file is already stored, so sending is faster
 *
 * **How it works:**
 * 1. `POST /v3/attachments` with file metadata → returns a presigned `upload_url` (valid for **15 minutes**) and a reusable `attachment_id`
 * 2. PUT the raw file bytes to the `upload_url` with the `required_headers` (no JSON or multipart — just the binary content)
 * 3. Reference the `attachment_id` in your media part when sending messages (stays valid unless deleted — see [Attachment Lifetime](#attachment-lifetime))
 *
 * **Key difference:** When you provide an external `url`, we download and process the file on every send.
 * When you use a pre-uploaded `attachment_id`, the file is already stored — so repeated sends skip the download step entirely.
 *
 * ## Attachment Lifetime
 *
 * An `attachment_id` and its CDN URL stay valid until the file is deleted. Three things delete it:
 *
 * | Trigger | Applies to |
 * |---|---|
 * | `DELETE /v3/attachments/{attachmentId}` | Any attachment you own |
 * | Ephemeral **attachments** tier (24–48h storage backstop) | Attachments on ephemeral-tier partners or phone numbers |
 * | Ephemeral **messages** tier | Does **not** remove attachment bytes on its own: ephemeral-tier objects are removed by the 24–48h storage backstop above, and persistent-tier attachments are kept until you `DELETE` them explicitly. |
 *
 * Deletion is not reversible, and there is no `attachment.deleted` webhook. On either
 * ephemeral tier, download anything you need to keep when you receive it rather than
 * re-fetching later, and do not assume a pre-uploaded `attachment_id` can be reused
 * indefinitely.
 *
 * ## Domain Allowlisting
 *
 * Attachment URLs in API responses are served from `cdn.linqapp.com`. This includes:
 * - `url` fields in media and voice memo message parts
 * - `download_url` fields in attachment and upload response objects
 *
 * If your application enforces domain allowlists (e.g., for SSRF protection), add:
 *
 * ```
 * cdn.linqapp.com
 * ```
 *
 * ## Supported File Types
 *
 * - **Images:** JPEG, PNG, GIF, HEIC, HEIF, TIFF, BMP
 * - **Videos:** MP4, MOV, M4V
 * - **Audio:** M4A, AAC, MP3, WAV, AIFF, CAF, AMR
 * - **Documents:** PDF, TXT, RTF, CSV, Office formats, ZIP
 * - **Contact & Calendar:** VCF, ICS
 *
 * Files you send are delivered as-is. The exception is voice memos: MP3 and M4A are converted to CAF so they play as voice messages.
 *
 * ## Receiving Attachments
 *
 * If a file can't be retrieved, the received message omits that media part and keeps the text and any other available files.
 * If no parts remain, the `message.received` webhook sends `parts: []`.
 * The parts that remain keep their original part index, so a reaction or reply can point to an index that is higher than their position in `parts`.
 *
 * ## Receiving Images and Audio
 *
 * On iMessage lines, inbound HEIC, HEIF, TIFF and CAF media is converted before it reaches you, so you don't need to transcode it yourself:
 *
 * | Contact sent | You receive |
 * |---|---|
 * | HEIC, HEIF, TIFF | JPEG: `mime_type` is `image/jpeg` and `filename` ends in `.jpeg` |
 * | CAF (voice memo) | M4A: `mime_type` is `audio/mp4` and `filename` ends in `.m4a` |
 *
 * `size_bytes` is the size of the converted file. Everything else arrives unchanged.
 *
 * ## Audio: Attachment vs Voice Memo
 *
 * Audio files sent as media parts appear as **downloadable file attachments** in iMessage.
 * To send audio as an **iMessage voice memo bubble** (with native inline playback UI),
 * use the dedicated `POST /v3/chats/{chatId}/voicememo` endpoint instead.
 *
 * ## File Size Limits
 *
 * - **URL-based (`url` field):** 10MB maximum
 * - **Pre-upload (`attachment_id`):** 100MB maximum
 *
 * ## Security & Ownership
 *
 * Every attachment is bound to the partner account that created or received it. The API enforces ownership on every operation that touches an attachment — sending, retrieving, deleting.
 *
 * **What this means for you:**
 *
 * - An attachment created under your API key can only be referenced by your API key.
 * - Submitting another partner's `attachment_id` returns `404 Not Found`. We do not disclose whether the id exists or belongs to someone else.
 * - Submitting a CDN URL that resolves to another partner's attachment is rejected before the send is attempted.
 * - Ownership enforcement applies uniformly across send, create-chat, voice memo, retrieve, and delete operations.
 *
 * Every attachment-affecting endpoint requires a valid partner API key. Unauthenticated calls return `401 Unauthorized`.
 *
 * ## Attachment URL Patterns
 *
 * Attachment URLs in API responses and webhook payloads use one of two layouts, depending on the attachment's tier:
 *
 * | Tier | URL pattern | TTL |
 * |---|---|---|
 * | Persistent (default) | `https://cdn.linqapp.com/attachments/partners/{partner_id}/{attachment_id}/{filename}` | Long-lived — the URL itself does not expire, but see [Attachment Lifetime](#attachment-lifetime) |
 * | Ephemeral | Pre-signed URL pointing at the ephemeral prefix on `cdn.linqapp.com` | 15 minutes per signed URL — re-fetch via the API for a fresh URL |
 *
 * Inbound media you receive over webhooks uses the same layout your outbound sends produce, so the URL you store and the URL you build look identical — no special casing in your client.
 *
 * ## Ephemeral Attachments (Privacy Tier)
 *
 * For regulated or sensitive content, opt in to the **ephemeral attachments** tier by contacting your Linq support contact. You can request it at two scopes:
 *
 * | Scope | Effect |
 * |---|---|
 * | **Partner-wide** | Every outbound and inbound attachment on every phone number under your account is routed through the ephemeral tier. |
 * | **Per phone number** | Only the specified phone numbers route their attachments through the ephemeral tier. The rest stay on the persistent tier. |
 *
 * **Behavioral differences vs the persistent default:**
 *
 * | Aspect | Persistent | Ephemeral |
 * |---|---|---|
 * | Download URL form | Long-lived CDN URL | Pre-signed URL with short TTL |
 * | Retention floor | Until you call `DELETE` | **Hard backstop: 24–48h** — even without an explicit `DELETE`, the platform removes the underlying bytes within roughly 24–48 hours of upload |
 * | URL re-fetch | Not required | Fetch via `GET /v3/attachments/{attachmentId}` for a fresh signed URL after TTL expiry |
 * | Cross-partner isolation | Enforced | Enforced |
 *
 * **When to choose ephemeral:**
 *
 * - Your downstream system processes the file immediately on receipt and does not need to re-read it later.
 * - You have a compliance requirement that the platform must not retain attachments beyond a short window.
 * - The content is high-sensitivity (PHI, financial documents, identity verification) and you do not want it sitting behind a long-lived URL.
 *
 * **Important:** ephemeral applies in *both directions* — outbound files you upload **and** inbound media received by the phone numbers in that scope. Download bytes you need to keep promptly, or fetch a fresh signed URL via the API when needed.
 *
 * ## Deleting an Attachment
 *
 * To permanently remove an attachment you own, use:
 *
 * ```http
 * DELETE /v3/attachments/{attachmentId}
 * Authorization: Bearer <your_api_key>
 * ```
 *
 * **What this does:**
 *
 * 1. Verifies the attachment is owned by your account. Returns `404` otherwise.
 * 2. Removes the underlying file from Linq storage.
 * 3. Records an audit entry (timestamp, partner, attachment id).
 *
 * **Response codes:**
 *
 * | Status | Meaning |
 * |---|---|
 * | `204 No Content` | Deletion succeeded. The attachment is removed from Linq storage; a persistent attachment's CDN URL can serve cached copies briefly (see below). |
 * | `400 Bad Request` | `attachmentId` is not a valid UUID. |
 * | `401 Unauthorized` | Missing or invalid API key. |
 * | `404 Not Found` | Attachment does not exist or is not owned by your account. |
 * | `500 Internal Server Error` | Transient infrastructure issue — safe to retry. |
 *
 * **Effect on message history:**
 *
 * - Messages that referenced the deleted attachment remain visible.
 * - The message part that pointed at the attachment is preserved with no attachment reference.
 * - Webhook payloads previously delivered to you retain the original URL string. Once the URL stops serving the file, requests to it return an error (`403` or `404`).
 *
 * **When the URL stops working:** the file is deleted from Linq storage before `204` is returned. Ephemeral and zero-retention URLs stop working immediately. A persistent attachment's URL is served through a CDN, and copies cached at its edge locations are cleared after the `204`. Until then, the old URL can still download the file, usually for under a minute and in rare cases for a few minutes. If you need to confirm deletion, poll the URL until it returns an error.
 *
 * Deletion is **irreversible**. Once `204` is returned, the file is removed from Linq storage — there is no undelete.
 *
 * ## Inbound Media Flow
 *
 * When one of your phone numbers receives a message with media (image, video, audio, document), the platform:
 *
 * 1. Stores the file under your partner account.
 * 2. Records metadata linked to the inbound message.
 * 3. Delivers a webhook whose `parts[]` array includes a `media` part with a `url` pointing at `cdn.linqapp.com`.
 * 4. If the receiving phone is opted in to ephemeral, the `url` is a short-TTL signed URL.
 *
 * You can acknowledge the webhook without fetching the file inline, and lazy-load via `GET /v3/attachments/{attachmentId}` later. For ephemeral attachments, retrieving via the API always returns a freshly-signed URL.
 *
 * ## Data Lifecycle Summary
 *
 * | Data | Persistent tier | Ephemeral tier |
 * |---|---|---|
 * | Attachment bytes | Retained until you `DELETE` | **Auto-removed within roughly 24–48 hours** of upload, independently of any message window. Also removable via `DELETE` |
 * | Attachment metadata (id, filename, mime type, size) | Retained until you `DELETE` | Removed alongside the bytes |
 * | Message body & parts | Retained per message-retention policy | Retained per message-retention policy — unless the line also has **ephemeral messages** enabled (see the Messages page), in which case the message's text, formatting, and attachment references are no longer retrievable through the API 24 hours after creation. Metadata is retained; see the Messages page for details |
 * | Audit log of deletions | Retained per platform retention policy | Retained per platform retention policy |
 *
 * **In transit:** TLS 1.2+ everywhere. **At rest:** AES-256 (server-side encryption).
 *
 * ## Compliance Checklist
 *
 * If you're integrating Linq under a security or privacy review, here is the short list:
 *
 * - Allowlist exactly one outbound domain: `cdn.linqapp.com`.
 * - Decide whether you need ephemeral attachments (high-sensitivity content) — request enablement through your Linq support contact.
 * - Implement `DELETE /v3/attachments/{attachmentId}` calls in your deletion workflow.
 * - Persist any attachments your application needs long-term — Linq is the authoritative source until you delete, but the ephemeral tier auto-purges within roughly 24–48 hours of upload.
 * - For audit: every deletion is logged on Linq's side. Surface a confirmation in your application UI based on the `204` response.
 * - For end-user "right to delete" requests: enumerate attachment ids and `DELETE` each. The platform does not provide a partner-wide wipe endpoint — deletion is per-attachment by design.
 */
export class Attachments extends APIResource {
  /**
   * **This endpoint is optional.** You can send media by simply providing a URL in
   * your message's media part — no pre-upload required. Use this endpoint only when
   * you want to upload a file ahead of time for reuse or latency optimization.
   *
   * Returns a presigned upload URL and a reusable `attachment_id` you can reference
   * in future messages. Attachments stored on the **ephemeral attachments tier**
   * (and their URLs) are removed within roughly 24–48 hours of upload, independently
   * of any message retention window. Attachments on the persistent tier are kept
   * until you `DELETE` them, regardless of message expiry.
   *
   * ## Step 1: Request an upload URL
   *
   * Call `POST /v3/attachments` with file metadata:
   *
   * ```json
   * {
   *   "filename": "photo.jpg",
   *   "content_type": "image/jpeg",
   *   "size_bytes": 1024000
   * }
   * ```
   *
   * The response includes an `upload_url` (valid for 15 minutes) and a reusable
   * `attachment_id`.
   *
   * ## Step 2: Upload the file
   *
   * Make a PUT request to the `upload_url` with the raw file bytes as the request
   * body. You **must** include all headers from `required_headers` exactly as
   * returned — the presigned URL is signed with these values and S3 will reject the
   * upload if they don't match.
   *
   * The request body is the binary file content — **not** JSON, **not** multipart
   * form data. The file must equal `size_bytes` bytes (the value you declared in
   * step 1).
   *
   * ```bash
   * curl -X PUT "<upload_url from step 1>" \
   *   -H "Content-Type: image/jpeg" \
   *   -H "Content-Length: 1024000" \
   *   --data-binary @photo.jpg
   * ```
   *
   * ## Step 3: Send a message with the attachment
   *
   * Reference the `attachment_id` in a media part with `POST /v3/chats`. The ID
   * stays valid for as many messages as you want — unless the attachment is stored
   * on the ephemeral attachments tier, in which case it is removed within roughly
   * 24–48 hours of upload.
   *
   * ```json
   * {
   *   "from": "+15559876543",
   *   "to": ["+15551234567"],
   *   "message": {
   *     "parts": [
   *       { "type": "media", "attachment_id": "<attachment_id from step 1>" }
   *     ]
   *   }
   * }
   * ```
   *
   * ## When to use this instead of a URL in the media part
   *
   * - Sending the same file to multiple recipients (avoids re-downloading each time)
   * - Large files where you want to separate upload from message send
   * - Latency-sensitive sends where the file should already be stored
   *
   * If you just need to send a file once, skip all of this and pass a `url` directly
   * in the media part instead.
   *
   * **File Size Limit:** 100MB
   *
   * **Unsupported Types:** WebP, SVG, FLAC, OGG, and executable files are explicitly
   * rejected.
   *
   * @example
   * ```ts
   * const attachment = await client.attachments.create({
   *   content_type: 'image/jpeg',
   *   filename: 'photo.jpg',
   *   size_bytes: 1024000,
   * });
   * ```
   */
  create(body: AttachmentCreateParams, options?: RequestOptions): APIPromise<AttachmentCreateResponse> {
    return this._client.post('/v3/attachments', { body, ...options });
  }

  /**
   * Retrieve metadata for a specific attachment including file information, and URLs
   * for downloading.
   *
   * `status`: (**deprecated** — will be removed in a future API version)
   *
   * @example
   * ```ts
   * const attachment = await client.attachments.retrieve(
   *   'abc12345-1234-5678-9abc-def012345678',
   * );
   * ```
   */
  retrieve(attachmentID: string, options?: RequestOptions): APIPromise<AttachmentRetrieveResponse> {
    return this._client.get(path`/v3/attachments/${attachmentID}`, options);
  }

  /**
   * Permanently delete an attachment owned by the authenticated partner.
   *
   * The file is removed from storage before `204` is returned. A persistent
   * attachment's CDN URL can keep serving cached copies briefly, usually for under a
   * minute.
   *
   * @example
   * ```ts
   * await client.attachments.delete(
   *   'abc12345-1234-5678-9abc-def012345678',
   * );
   * ```
   */
  delete(attachmentID: string, options?: RequestOptions): APIPromise<void> {
    return this._client.delete(path`/v3/attachments/${attachmentID}`, {
      ...options,
      headers: buildHeaders([{ Accept: '*/*' }, options?.headers]),
    });
  }
}

/**
 * Supported MIME types for file attachments and media URLs.
 *
 * **Images:** image/jpeg, image/png, image/gif, image/heic, image/heif,
 * image/tiff, image/bmp, image/webp, image/x-icon
 *
 * **Videos:** video/mp4, video/quicktime, video/mpeg, video/mpeg2,
 * video/x-msvideo, video/3gpp
 *
 * **Audio:** audio/mpeg, audio/x-m4a, audio/x-caf, audio/x-wav, audio/x-aiff,
 * audio/aac, audio/midi, audio/amr
 *
 * **Wallet passes:** application/vnd.apple.pkpass
 *
 * **Documents:** application/pdf, text/plain, text/markdown, text/vcard, text/rtf,
 * text/csv, text/calendar, application/json, application/msword,
 * application/vnd.openxmlformats-officedocument.wordprocessingml.document,
 * application/vnd.ms-excel,
 * application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,
 * application/vnd.ms-powerpoint,
 * application/vnd.openxmlformats-officedocument.presentationml.presentation,
 * application/x-iwork-pages-sffpages, application/x-iwork-numbers-sffnumbers,
 * application/x-iwork-keynote-sffkey, application/epub+zip, application/zip,
 * application/x-gzip
 *
 * **Converted when received:** a Linq iMessage line converts these when it
 * receives them. Files you send are delivered as-is. See
 * [Receiving Images and Audio](/channel/imessage/api/resources/attachments#receiving-images-and-audio).
 *
 * - `audio/x-caf` — converted to `audio/mp4` (M4A).
 * - `image/tiff` — converted to `image/jpeg`.
 *
 * **Deprecated (accepted but transcoded):**
 *
 * - `audio/mp3` — Deprecated. Use `audio/mpeg` instead. Files sent as audio/mp3
 *   will be delivered as audio/mpeg.
 * - `audio/mp4` — Deprecated. Use `audio/x-m4a` instead. Files sent as audio/mp4
 *   will be delivered as audio/x-m4a.
 * - `audio/aiff` — Deprecated. Use `audio/x-aiff` instead. Files sent as
 *   audio/aiff will be delivered as audio/x-aiff.
 *
 * **Unsupported:** FLAC, OGG, and executable files are explicitly rejected.
 */
export type SupportedContentType =
  | 'image/jpeg'
  | 'image/png'
  | 'image/gif'
  | 'image/heic'
  | 'image/heif'
  | 'image/tiff'
  | 'image/bmp'
  | 'image/webp'
  | 'image/x-icon'
  | 'video/mp4'
  | 'video/quicktime'
  | 'video/mpeg'
  | 'video/mpeg2'
  | 'video/x-m4v'
  | 'video/x-msvideo'
  | 'video/3gpp'
  | 'audio/mpeg'
  | 'audio/mp3'
  | 'audio/x-m4a'
  | 'audio/mp4'
  | 'audio/x-caf'
  | 'audio/x-wav'
  | 'audio/x-aiff'
  | 'audio/aiff'
  | 'audio/aac'
  | 'audio/midi'
  | 'audio/amr'
  | 'application/pdf'
  | 'application/vnd.apple.pkpass'
  | 'text/plain'
  | 'text/markdown'
  | 'text/vcard'
  | 'text/rtf'
  | 'text/csv'
  | 'text/calendar'
  | 'application/msword'
  | 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  | 'application/vnd.ms-excel'
  | 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
  | 'application/vnd.ms-powerpoint'
  | 'application/vnd.openxmlformats-officedocument.presentationml.presentation'
  | 'application/x-iwork-pages-sffpages'
  | 'application/x-iwork-numbers-sffnumbers'
  | 'application/x-iwork-keynote-sffkey'
  | 'application/epub+zip'
  | 'application/json'
  | 'application/zip'
  | 'application/x-gzip';

export interface AttachmentCreateResponse {
  /**
   * Unique identifier for the attachment
   */
  attachment_id: string;

  /**
   * Stable CDN URL for the file. Use the `attachment_id` to reference this file in
   * media parts when sending messages. Files on the ephemeral attachments tier — and
   * this URL — are removed within roughly 24–48 hours of upload, independently of
   * any message retention window.
   */
  download_url: string;

  /**
   * When the upload URL expires (15 minutes from now)
   */
  expires_at: string;

  /**
   * HTTP method to use for upload (always PUT)
   */
  http_method: 'PUT';

  /**
   * HTTP headers that must be set on the upload request. The presigned URL is signed
   * with these exact values — S3 will reject the upload if they don't match.
   */
  required_headers: { [key: string]: string };

  /**
   * Presigned URL for uploading the file. PUT the raw binary file content to this
   * URL with the `required_headers`. Do not JSON-encode or multipart-wrap the body.
   * Expires after 15 minutes. Treat the URL as opaque — the hostname depends on
   * partner configuration and is the same across sandbox and production.
   */
  upload_url: string;
}

export interface AttachmentRetrieveResponse {
  /**
   * Unique identifier for the attachment (UUID)
   */
  id: string;

  /**
   * Supported MIME types for file attachments and media URLs.
   *
   * **Images:** image/jpeg, image/png, image/gif, image/heic, image/heif,
   * image/tiff, image/bmp, image/webp, image/x-icon
   *
   * **Videos:** video/mp4, video/quicktime, video/mpeg, video/mpeg2,
   * video/x-msvideo, video/3gpp
   *
   * **Audio:** audio/mpeg, audio/x-m4a, audio/x-caf, audio/x-wav, audio/x-aiff,
   * audio/aac, audio/midi, audio/amr
   *
   * **Wallet passes:** application/vnd.apple.pkpass
   *
   * **Documents:** application/pdf, text/plain, text/markdown, text/vcard, text/rtf,
   * text/csv, text/calendar, application/json, application/msword,
   * application/vnd.openxmlformats-officedocument.wordprocessingml.document,
   * application/vnd.ms-excel,
   * application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,
   * application/vnd.ms-powerpoint,
   * application/vnd.openxmlformats-officedocument.presentationml.presentation,
   * application/x-iwork-pages-sffpages, application/x-iwork-numbers-sffnumbers,
   * application/x-iwork-keynote-sffkey, application/epub+zip, application/zip,
   * application/x-gzip
   *
   * **Converted when received:** a Linq iMessage line converts these when it
   * receives them. Files you send are delivered as-is. See
   * [Receiving Images and Audio](/channel/imessage/api/resources/attachments#receiving-images-and-audio).
   *
   * - `audio/x-caf` — converted to `audio/mp4` (M4A).
   * - `image/tiff` — converted to `image/jpeg`.
   *
   * **Deprecated (accepted but transcoded):**
   *
   * - `audio/mp3` — Deprecated. Use `audio/mpeg` instead. Files sent as audio/mp3
   *   will be delivered as audio/mpeg.
   * - `audio/mp4` — Deprecated. Use `audio/x-m4a` instead. Files sent as audio/mp4
   *   will be delivered as audio/x-m4a.
   * - `audio/aiff` — Deprecated. Use `audio/x-aiff` instead. Files sent as
   *   audio/aiff will be delivered as audio/x-aiff.
   *
   * **Unsupported:** FLAC, OGG, and executable files are explicitly rejected.
   */
  content_type: SupportedContentType;

  /**
   * When the attachment was created
   */
  created_at: string;

  /**
   * Original filename of the attachment
   */
  filename: string;

  /**
   * Size of the attachment in bytes
   */
  size_bytes: number;

  /**
   * @deprecated status is no longer a useful signal
   */
  status: 'pending' | 'complete' | 'failed';

  /**
   * URL to download the attachment
   */
  download_url?: string;
}

export interface AttachmentCreateParams {
  /**
   * Supported MIME types for file attachments and media URLs.
   *
   * **Images:** image/jpeg, image/png, image/gif, image/heic, image/heif,
   * image/tiff, image/bmp, image/webp, image/x-icon
   *
   * **Videos:** video/mp4, video/quicktime, video/mpeg, video/mpeg2,
   * video/x-msvideo, video/3gpp
   *
   * **Audio:** audio/mpeg, audio/x-m4a, audio/x-caf, audio/x-wav, audio/x-aiff,
   * audio/aac, audio/midi, audio/amr
   *
   * **Wallet passes:** application/vnd.apple.pkpass
   *
   * **Documents:** application/pdf, text/plain, text/markdown, text/vcard, text/rtf,
   * text/csv, text/calendar, application/json, application/msword,
   * application/vnd.openxmlformats-officedocument.wordprocessingml.document,
   * application/vnd.ms-excel,
   * application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,
   * application/vnd.ms-powerpoint,
   * application/vnd.openxmlformats-officedocument.presentationml.presentation,
   * application/x-iwork-pages-sffpages, application/x-iwork-numbers-sffnumbers,
   * application/x-iwork-keynote-sffkey, application/epub+zip, application/zip,
   * application/x-gzip
   *
   * **Converted when received:** a Linq iMessage line converts these when it
   * receives them. Files you send are delivered as-is. See
   * [Receiving Images and Audio](/channel/imessage/api/resources/attachments#receiving-images-and-audio).
   *
   * - `audio/x-caf` — converted to `audio/mp4` (M4A).
   * - `image/tiff` — converted to `image/jpeg`.
   *
   * **Deprecated (accepted but transcoded):**
   *
   * - `audio/mp3` — Deprecated. Use `audio/mpeg` instead. Files sent as audio/mp3
   *   will be delivered as audio/mpeg.
   * - `audio/mp4` — Deprecated. Use `audio/x-m4a` instead. Files sent as audio/mp4
   *   will be delivered as audio/x-m4a.
   * - `audio/aiff` — Deprecated. Use `audio/x-aiff` instead. Files sent as
   *   audio/aiff will be delivered as audio/x-aiff.
   *
   * **Unsupported:** FLAC, OGG, and executable files are explicitly rejected.
   */
  content_type: SupportedContentType;

  /**
   * Name of the file to upload
   */
  filename: string;

  /**
   * Size of the file in bytes (max 100MB)
   */
  size_bytes: number;
}

export declare namespace Attachments {
  export {
    type SupportedContentType as SupportedContentType,
    type AttachmentCreateResponse as AttachmentCreateResponse,
    type AttachmentRetrieveResponse as AttachmentRetrieveResponse,
    type AttachmentCreateParams as AttachmentCreateParams,
  };
}
