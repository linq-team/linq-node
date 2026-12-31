# Changelog

## [0.98.2](https://github.com/linq-team/linq-node/compare/v0.98.1...v0.98.2) (2026-12-31)


### Bug Fixes

* clarify location timestamp represents phone report time ([e5346fc](https://github.com/linq-team/linq-node/commit/e5346fccf2ec4e791decd50b967a56d8d4ed6123))

## [0.98.1](https://github.com/linq-team/linq-node/compare/v0.98.0...v0.98.1) (2026-12-31)


### Bug Fixes

* clarify webhook target_url contains only scheme and host ([44dc648](https://github.com/linq-team/linq-node/commit/44dc6481841aca6086160180735f31919c59f1b2))

## [0.98.0](https://github.com/linq-team/linq-node/compare/v0.97.2...v0.98.0) (2026-12-30)


### Features

* add line_type parameter to control imessage or rcs preference ([b97d7ec](https://github.com/linq-team/linq-node/commit/b97d7ec3f0e4c3ed7cccc056dda62f41775bf00d))

## [0.97.2](https://github.com/linq-team/linq-node/compare/v0.97.1...v0.97.2) (2026-12-30)


### Chores

* update example request parameters in readme ([4be84a6](https://github.com/linq-team/linq-node/commit/4be84a60146b05d851f4ba2edd35d67bfb98d37d))

## [0.97.1](https://github.com/linq-team/linq-node/compare/v0.97.0...v0.97.1) (2026-12-30)


### Documentation

* clarify message.read webhook behavior for imessage read receipts ([b710b93](https://github.com/linq-team/linq-node/commit/b710b934c846ddb7c97aaf587112ba7aba88015b))

## [0.97.0](https://github.com/linq-team/linq-node/compare/v0.96.3...v0.97.0) (2026-12-30)


### Features

* add chat details to message failed webhook events ([fb6b77c](https://github.com/linq-team/linq-node/commit/fb6b77cce8281e12ce5a23432dd8d0cb010c384f))

## [0.96.3](https://github.com/linq-team/linq-node/compare/v0.96.2...v0.96.3) (2026-12-29)


### Bug Fixes

* clarify imessage capability check behavior and error handling ([d843696](https://github.com/linq-team/linq-node/commit/d84369651fd5fb9c8519eb0fe36dbc813b79e3ba))

## [0.96.2](https://github.com/linq-team/linq-node/compare/v0.96.1...v0.96.2) (2026-12-29)


### Documentation

* clarify idempotency-key header usage; the body parameter is still supported for backward compatibility ([b338808](https://github.com/linq-team/linq-node/commit/b3388084e2791e829876a87fd55ee8be8941f815))

## [0.96.1](https://github.com/linq-team/linq-node/compare/v0.96.0...v0.96.1) (2026-12-29)


### Documentation

* add section about handling missing attachments in received messages ([5233d1b](https://github.com/linq-team/linq-node/commit/5233d1b4e7611006b1c2275c86ef9fa61a45dcab))

## [0.96.0](https://github.com/linq-team/linq-node/compare/v0.95.0...v0.96.0) (2026-12-29)


### ⚠ BREAKING CHANGES

* send one idempotency key per call; set it in request options

### Features

* send one idempotency key per call; set it in request options ([08aae16](https://github.com/linq-team/linq-node/commit/08aae162e0ea5209aeb19bc7d9e518e1c2828281))

## [0.95.0](https://github.com/linq-team/linq-node/compare/v0.94.2...v0.95.0) (2026-12-29)


### Features

* add idempotency key support to send endpoints ([3fcf2a3](https://github.com/linq-team/linq-node/commit/3fcf2a3ed6e68529fc15df100c307ca99f97b87b))

## [0.94.2](https://github.com/linq-team/linq-node/compare/v0.94.1...v0.94.2) (2026-12-28)


### Bug Fixes

* remove unsupported mime types from file attachment docs ([79e2caf](https://github.com/linq-team/linq-node/commit/79e2caf795ec1e674bb8485b9445954f4f73275c))

## [0.94.1](https://github.com/linq-team/linq-node/compare/v0.94.0...v0.94.1) (2026-12-28)


### Bug Fixes

* clarify messaging guidance for flagged delivery line status ([ba30f6a](https://github.com/linq-team/linq-node/commit/ba30f6adcd50e487448810f0c2c2019aca9d34ff))

## [0.94.0](https://github.com/linq-team/linq-node/compare/v0.93.0...v0.94.0) (2026-12-22)


### Features

* improve routing header documentation for webhook delivery affinity ([b1f8b4a](https://github.com/linq-team/linq-node/commit/b1f8b4a4dbe45cd382b015fdc1893c5301a311c8))

## [0.93.0](https://github.com/linq-team/linq-node/compare/v0.92.0...v0.93.0) (2026-12-21)


### Features

* add rcs support to contact card sharing and management ([fda8ce3](https://github.com/linq-team/linq-node/commit/fda8ce3a5fd2ca780b0c0d2cdab2d4e0c1e406ed))

## [0.92.0](https://github.com/linq-team/linq-node/compare/v0.91.2...v0.92.0) (2026-12-18)


### Features

* clarify idempotency behavior for failed messages and media handling ([cfd76de](https://github.com/linq-team/linq-node/commit/cfd76de7a12b1740312b875ad085f23197d90897))

## [0.91.2](https://github.com/linq-team/linq-node/compare/v0.91.1...v0.91.2) (2026-12-17)


### Bug Fixes

* clarify attachment deletion behavior and cdn caching ([d3b1af3](https://github.com/linq-team/linq-node/commit/d3b1af36202f1dc987ae5c09be09ec170f0663fa))

## [0.91.1](https://github.com/linq-team/linq-node/compare/v0.91.0...v0.91.1) (2026-12-17)


### Bug Fixes

* clarify group chat icon removal in update chat endpoint ([5fba832](https://github.com/linq-team/linq-node/commit/5fba8322435c12308b073cb34ec7417343b98d0f))

## [0.91.0](https://github.com/linq-team/linq-node/compare/v0.90.2...v0.91.0) (2026-12-14)


### Features

* clarify delivery receipts and multi-part media behavior for sms/rcs ([12dbd7e](https://github.com/linq-team/linq-node/commit/12dbd7e4b6253a6abb0f139e0a84b66e8e3bdd1b))

## [0.90.2](https://github.com/linq-team/linq-node/compare/v0.90.1...v0.90.2) (2026-12-10)


### Chores

* update sdk docs and mcp server version ([be74a6b](https://github.com/linq-team/linq-node/commit/be74a6b692b397be22f103c2e58c9804350c19e7))

## [0.90.1](https://github.com/linq-team/linq-node/compare/v0.90.0...v0.90.1) (2026-12-10)


### Chores

* update mcp server version to 0.90.0 ([77f4af7](https://github.com/linq-team/linq-node/commit/77f4af79a9d596ceddbe6fb7f8f9a318938bf641))

## [0.90.0](https://github.com/linq-team/linq-node/compare/v0.89.1...v0.90.0) (2026-12-09)


### Features

* add rcs tapback emoji support details ([fce3405](https://github.com/linq-team/linq-node/commit/fce34053c46da4aeb6e32c2290750ae8ecbb0d86))

## [0.89.1](https://github.com/linq-team/linq-node/compare/v0.89.0...v0.89.1) (2026-12-08)


### Bug Fixes

* extend webhook retry window from 30 minutes to 1 hour ([e763887](https://github.com/linq-team/linq-node/commit/e763887dd73e016dddde7e1b39aa234d630eccd6))

## [0.89.0](https://github.com/linq-team/linq-node/compare/v0.88.4...v0.89.0) (2026-12-08)


### Features

* add subject line support for messages ([a145264](https://github.com/linq-team/linq-node/commit/a145264b40da33a5f3798d1eec93f37b377a8e75))

## [0.88.4](https://github.com/linq-team/linq-node/compare/v0.88.3...v0.88.4) (2026-12-07)


### Bug Fixes

* clarify message failure behavior and deprecate error code 4006 ([752862f](https://github.com/linq-team/linq-node/commit/752862fbdc26683e27d80b6c76200dd5ec050fd9))

## [0.88.3](https://github.com/linq-team/linq-node/compare/v0.88.2...v0.88.3) (2026-12-04)


### Documentation

* add link card expiry information ([034ee41](https://github.com/linq-team/linq-node/commit/034ee418deba656a0e1e9e0a68b83159d8b4e40b))

## [0.88.2](https://github.com/linq-team/linq-node/compare/v0.88.1...v0.88.2) (2026-12-04)


### Bug Fixes

* remove calls api endpoints ([7cce237](https://github.com/linq-team/linq-node/commit/7cce2375dbd8c358d24c294af8c6fdd543a7f67d))

## [0.88.1](https://github.com/linq-team/linq-node/compare/v0.88.0...v0.88.1) (2026-12-03)


### Bug Fixes

* clarify ephemeral messages retention to fixed 24-hour window ([b3b47dd](https://github.com/linq-team/linq-node/commit/b3b47ddf816de80b4180b5a3f11bff2e9874cf24))

## [0.88.0](https://github.com/linq-team/linq-node/compare/v0.87.2...v0.88.0) (2026-12-02)


### Features

* clarify imessage media format conversions for inbound and outbound ([5e56dda](https://github.com/linq-team/linq-node/commit/5e56ddaff3d80b3ae3508217621b64bfbdadda51))

## [0.87.2](https://github.com/linq-team/linq-node/compare/v0.87.1...v0.87.2) (2026-12-01)


### Bug Fixes

* add device identification to message edit events ([e12651e](https://github.com/linq-team/linq-node/commit/e12651eace74fdd295e9decee99167c6dcf15bd8))

## [0.87.1](https://github.com/linq-team/linq-node/compare/v0.87.0...v0.87.1) (2026-11-30)


### Bug Fixes

* clarify poll option creator and sender semantics ([7512d2d](https://github.com/linq-team/linq-node/commit/7512d2db5a2dcb445e1f6ce5519cef2164012cd1))

## [0.87.0](https://github.com/linq-team/linq-node/compare/v0.86.5...v0.87.0) (2026-11-30)


### Features

* add device identification to webhooks for inbound messages and reactions ([18224ad](https://github.com/linq-team/linq-node/commit/18224ad99a3ee8f4b5083d1c26e65cd091518bf5))

## [0.86.5](https://github.com/linq-team/linq-node/compare/v0.86.4...v0.86.5) (2026-11-24)


### Chores

* reorder per-language examples in api docs ([0f7acef](https://github.com/linq-team/linq-node/commit/0f7acef95451a73366e702f6a44ed0676a902553))

## [0.86.4](https://github.com/linq-team/linq-node/compare/v0.86.3...v0.86.4) (2026-11-24)


### Chores

* bump mcp server version and go sdk release ([abb89bf](https://github.com/linq-team/linq-node/commit/abb89bf312f01fde548ab906098d2f4cab4e0a9a))

## [0.86.3](https://github.com/linq-team/linq-node/compare/v0.86.2...v0.86.3) (2026-11-23)


### Bug Fixes

* update phone reputation documentation links and descriptions ([13e94fc](https://github.com/linq-team/linq-node/commit/13e94fceeca6fb1e81894b390d914a40c007b4d5))

## [0.86.2](https://github.com/linq-team/linq-node/compare/v0.86.1...v0.86.2) (2026-11-20)


### Bug Fixes

* clarify new conversation rate warning behavior ([bb58a49](https://github.com/linq-team/linq-node/commit/bb58a49f6f35e8b07c52398eddf6b58b4a41e82f))

## [0.86.1](https://github.com/linq-team/linq-node/compare/v0.86.0...v0.86.1) (2026-11-19)


### Bug Fixes

* update example in reputation driver label description ([f26807e](https://github.com/linq-team/linq-node/commit/f26807ea625d7984dc57b710cdf7f0e0565a82b0))

## [0.86.0](https://github.com/linq-team/linq-node/compare/v0.85.2...v0.86.0) (2026-11-19)


### Features

* add text_decorations support to mention parts ([1a67f1b](https://github.com/linq-team/linq-node/commit/1a67f1ba9899f54179805bacf83cd78214be1d44))

## [0.85.2](https://github.com/linq-team/linq-node/compare/v0.85.1...v0.85.2) (2026-11-19)


### Bug Fixes

* update reputation driver label example text ([62781fa](https://github.com/linq-team/linq-node/commit/62781fa3f014de8741eb7de815afb3cc35f93a05))

## [0.85.1](https://github.com/linq-team/linq-node/compare/v0.85.0...v0.85.1) (2026-11-19)


### Bug Fixes

* improve clarity in reputation driver descriptions ([664eb92](https://github.com/linq-team/linq-node/commit/664eb92d4473cd1d74f2d5d36b19643631499212))

## [0.85.0](https://github.com/linq-team/linq-node/compare/v0.84.0...v0.85.0) (2026-11-19)


### Features

* add label field to reputation driver details ([9d70140](https://github.com/linq-team/linq-node/commit/9d70140ff1d8eaa9de198ff2922cdfe0ad114ead))

## [0.84.0](https://github.com/linq-team/linq-node/compare/v0.83.1...v0.84.0) (2026-11-18)


### Features

* clarify imessage capability check behavior without from parameter ([48bdd1a](https://github.com/linq-team/linq-node/commit/48bdd1aaa2bab3c8d4cd393f7ac1bbd20072f074))

## [0.83.1](https://github.com/linq-team/linq-node/compare/v0.83.0...v0.83.1) (2026-11-18)


### Bug Fixes

* clarify sms exclusion for send failure webhook event 4006 ([bec9e38](https://github.com/linq-team/linq-node/commit/bec9e38427d8eaa7e2ccb540bf33374d4baaeec1))

## [0.83.0](https://github.com/linq-team/linq-node/compare/v0.82.7...v0.83.0) (2026-11-16)


### Features

* add anchor parameter for sticker placement alignment ([30c21d7](https://github.com/linq-team/linq-node/commit/30c21d7378e0c2f2a6be5c53e3ca46d1cf21d6dc))

## [0.82.7](https://github.com/linq-team/linq-node/compare/v0.82.6...v0.82.7) (2026-11-13)


### Bug Fixes

* clarify messaging for flagged line delivery problems ([4ace23e](https://github.com/linq-team/linq-node/commit/4ace23e4f96d28eeaf9e3b062f8650c634d77b53))

## [0.82.6](https://github.com/linq-team/linq-node/compare/v0.82.5...v0.82.6) (2026-11-11)


### Bug Fixes

* update webhook retry backoff timing and add additional retry attempts ([c9af3c8](https://github.com/linq-team/linq-node/commit/c9af3c800420e41b10522d3bbb0c3d9b79cde4b9))

## [0.82.5](https://github.com/linq-team/linq-node/compare/v0.82.4...v0.82.5) (2026-11-10)


### Bug Fixes

* clarify message.failed webhook event ordering and delivery possibilities ([f18990b](https://github.com/linq-team/linq-node/commit/f18990b31b109bb7cd8b7718534348faca1b0ecb))

## [0.82.4](https://github.com/linq-team/linq-node/compare/v0.82.3...v0.82.4) (2026-11-10)


### Bug Fixes

* update message timeout error reason text ([8610d2b](https://github.com/linq-team/linq-node/commit/8610d2b0f5c6b6e3e46bdc8dce5fd69bfff9f62f))

## [0.82.3](https://github.com/linq-team/linq-node/compare/v0.82.2...v0.82.3) (2026-11-09)


### Documentation

* clarify sticker placement coordinate system and behavior ([2470048](https://github.com/linq-team/linq-node/commit/247004842f8bdc3962f15419daf87f4b004a9fa2))

## [0.82.2](https://github.com/linq-team/linq-node/compare/v0.82.1...v0.82.2) (2026-11-06)


### Bug Fixes

* restore MCP Registry metadata after SDK regeneration ([#279](https://github.com/linq-team/linq-node/issues/279)) ([298506f](https://github.com/linq-team/linq-node/commit/298506fc64f830fdaefd68dbbc99d85cce8b5414))

## [0.82.1](https://github.com/linq-team/linq-node/compare/v0.82.0...v0.82.1) (2026-11-06)


### Documentation

* update sip configuration guidance in api documentation ([0f7fe57](https://github.com/linq-team/linq-node/commit/0f7fe57f7634dc4992b0049ef202e57e7a2c5291))

## [0.82.0](https://github.com/linq-team/linq-node/compare/v0.81.0...v0.82.0) (2026-11-06)


### Features

* support image tapbacks and improve reaction documentation ([bf569a9](https://github.com/linq-team/linq-node/commit/bf569a9a6fa7be34ca196023d0cfbe40eaaf4210))

## [0.81.0](https://github.com/linq-team/linq-node/compare/v0.80.0...v0.81.0) (2026-11-06)


### Features

* add force_notify option for imessage voice memos ([f429b6e](https://github.com/linq-team/linq-node/commit/f429b6e1cbcfdb7510d84ddf1e8229b4ac07f6df))

## [0.80.0](https://github.com/linq-team/linq-node/compare/v0.79.0...v0.80.0) (2026-11-05)


### Features

* publish reviewed MCP registry metadata with GitHub OIDC ([#271](https://github.com/linq-team/linq-node/issues/271)) ([a7e48a6](https://github.com/linq-team/linq-node/commit/a7e48a675a6a868f915d5fc2598bd107313cdbac))

## [0.79.0](https://github.com/linq-team/linq-node/compare/v0.78.0...v0.79.0) (2026-11-05)


### Features

* prepare official Linq MCP directory submissions ([#269](https://github.com/linq-team/linq-node/issues/269)) ([ed3116b](https://github.com/linq-team/linq-node/commit/ed3116b391c8fdeb5dc077db29921db1737453e3))

## [0.78.0](https://github.com/linq-team/linq-node/compare/v0.77.0...v0.78.0) (2026-10-09)


### Features

* add rate limit information and 429 responses to chat sharing and contact card endpoints ([537301e](https://github.com/linq-team/linq-node/commit/537301e13801f07dae4f547d6feec4d8f7260e7c))

## [0.77.0](https://github.com/linq-team/linq-node/compare/v0.76.0...v0.77.0) (2026-10-08)


### Features

* add line_type field to handle and phone number resources ([0d281e2](https://github.com/linq-team/linq-node/commit/0d281e2532589042375c8df34d46851466a1acba))

## [0.76.0](https://github.com/linq-team/linq-node/compare/v0.75.1...v0.76.0) (2026-10-08)


### Features

* add type parameter to phone number resolution endpoint ([6ea95de](https://github.com/linq-team/linq-node/commit/6ea95de1d1b42d369716a83bc631d2fe41ea919f))

## [0.75.1](https://github.com/linq-team/linq-node/compare/v0.75.0...v0.75.1) (2026-10-01)


### Bug Fixes

* clarify imessage app card update delivery requirements ([a3adccd](https://github.com/linq-team/linq-node/commit/a3adccda21124324844588e31e808a05b5b00952))

## [0.75.0](https://github.com/linq-team/linq-node/compare/v0.74.0...v0.75.0) (2026-09-26)


### Features

* add token_prefix to api_token webhook events ([f905ac7](https://github.com/linq-team/linq-node/commit/f905ac7d6ae16fd10ae1917d3a02b84b1d1e6898))

## [0.74.0](https://github.com/linq-team/linq-node/compare/v0.73.0...v0.74.0) (2026-09-26)


### Features

* add expires_at field to api token webhook events ([5ce3675](https://github.com/linq-team/linq-node/commit/5ce3675de5d79cb5ad97f529790ac866fd0c94e0))

## [0.73.0](https://github.com/linq-team/linq-node/compare/v0.72.1...v0.73.0) (2026-09-26)


### Features

* split contact card name into first and last name fields ([35e06f4](https://github.com/linq-team/linq-node/commit/35e06f458170734c3cc55f068598b60f4f3491c5))

## [0.72.1](https://github.com/linq-team/linq-node/compare/v0.72.0...v0.72.1) (2026-09-26)


### Bug Fixes

* remove environment id field from webhook payloads ([0c42853](https://github.com/linq-team/linq-node/commit/0c42853450bee8ea50b5c0deeff7bf80bd2c25e6))

## [0.72.0](https://github.com/linq-team/linq-node/compare/v0.71.2...v0.72.0) (2026-09-26)


### Features

* add webhook events for account changes ([44e422e](https://github.com/linq-team/linq-node/commit/44e422e11636defc922be8910438bbdcbb0b9bf3))

## [0.71.2](https://github.com/linq-team/linq-node/compare/v0.71.1...v0.71.2) (2026-09-26)


### Bug Fixes

* update webhook retry behavior to 30-minute window with adjusted timing ([8ff6d5b](https://github.com/linq-team/linq-node/commit/8ff6d5b43fc92e44cc0b57f7136880d20a6741c8))

## [0.71.1](https://github.com/linq-team/linq-node/compare/v0.71.0...v0.71.1) (2026-09-22)


### Bug Fixes

* clarify contact card requirement for sharing contact info ([027d46b](https://github.com/linq-team/linq-node/commit/027d46b0156fff59f6c7a400ae43c08c3c4c0345))

## [0.71.0](https://github.com/linq-team/linq-node/compare/v0.70.1...v0.71.0) (2026-09-20)


### Features

* add actor_handle to chat typing indicator events ([a029e28](https://github.com/linq-team/linq-node/commit/a029e28013ba1cf5c3f9a52389be05d0c63f698e))

## [0.70.1](https://github.com/linq-team/linq-node/compare/v0.70.0...v0.70.1) (2026-09-19)


### Bug Fixes

* update webhook header name examples to reflect current api ([24b5f0a](https://github.com/linq-team/linq-node/commit/24b5f0abdd8fcd6ae673f8a2634ce30ba2b6e51e))

## [0.70.0](https://github.com/linq-team/linq-node/compare/v0.69.2...v0.70.0) (2026-09-19)


### Features

* add delivery affinity routing headers to webhook subscriptions ([cb07cd9](https://github.com/linq-team/linq-node/commit/cb07cd9518699fb99f65a7bf798c30350e2bc186))

## [0.69.2](https://github.com/linq-team/linq-node/compare/v0.69.1...v0.69.2) (2026-09-18)


### Documentation

* clarify message transport behavior for newly created chats ([4489d7a](https://github.com/linq-team/linq-node/commit/4489d7a602e727806f4da257b4332f90a3da6ea4))

## [0.69.1](https://github.com/linq-team/linq-node/compare/v0.69.0...v0.69.1) (2026-09-16)


### Bug Fixes

* remove environment_id field from subscription objects ([f4c718e](https://github.com/linq-team/linq-node/commit/f4c718e58baf7bc715a568bd6864ad5addd3a0ae))

## [0.69.0](https://github.com/linq-team/linq-node/compare/v0.68.0...v0.69.0) (2026-09-15)


### Features

* add inline stickers support for imessage text messages ([ebe8ec1](https://github.com/linq-team/linq-node/commit/ebe8ec1add46deb06de17b87769b7bcf53b89499))

## [0.68.0](https://github.com/linq-team/linq-node/compare/v0.67.0...v0.68.0) (2026-09-14)


### Features

* add phone_number.assigned and phone_number.released webhooks ([72db641](https://github.com/linq-team/linq-node/commit/72db6410dde9c1beffd73b4884426e40a8bc5a4d))

## [0.67.0](https://github.com/linq-team/linq-node/compare/v0.66.3...v0.67.0) (2026-09-14)


### Features

* add environment_id field to subscription objects ([10b2714](https://github.com/linq-team/linq-node/commit/10b2714ee25c146058db25888ba345062fa8b790))
* clarify sticker behavior for animated images and simplify docs ([10b2714](https://github.com/linq-team/linq-node/commit/10b2714ee25c146058db25888ba345062fa8b790))

## [0.66.3](https://github.com/linq-team/linq-node/compare/v0.66.2...v0.66.3) (2026-09-11)


### Bug Fixes

* clarify location sharing stop endpoint behavior ([530026d](https://github.com/linq-team/linq-node/commit/530026d0f5e0731a8fb7243ebf61648f1b305d81))

## [0.66.2](https://github.com/linq-team/linq-node/compare/v0.66.1...v0.66.2) (2026-09-11)


### Documentation

* add example to stop chat location sharing request ([674f4fd](https://github.com/linq-team/linq-node/commit/674f4fdafdedd36e630c91d262231a2038ea094b))

## [0.66.1](https://github.com/linq-team/linq-node/compare/v0.66.0...v0.66.1) (2026-09-10)


### Bug Fixes

* adjust sticker scale parameter bounds and defaults ([f223b88](https://github.com/linq-team/linq-node/commit/f223b8852062567a2855f3f07ca81f0ca0208143))

## [0.66.0](https://github.com/linq-team/linq-node/compare/v0.65.2...v0.66.0) (2026-09-10)


### Features

* add emoji sticker support alongside url and attachment_id ([1f2d31f](https://github.com/linq-team/linq-node/commit/1f2d31f967e4df4d0afc7e968b5546a64b1aac26))

## [0.65.2](https://github.com/linq-team/linq-node/compare/v0.65.1...v0.65.2) (2026-09-10)


### Documentation

* clarify message service transport semantics ([4c61b36](https://github.com/linq-team/linq-node/commit/4c61b3655ad9dc0ebdc0d2ab9f85f949f7e95e09))

## [0.65.1](https://github.com/linq-team/linq-node/compare/v0.65.0...v0.65.1) (2026-09-09)


### Bug Fixes

* add 503 rate limit error responses to contact card endpoints ([4b518a2](https://github.com/linq-team/linq-node/commit/4b518a223aed717d9b55e9930c503c85a858b90a))

## [0.65.0](https://github.com/linq-team/linq-node/compare/v0.64.0...v0.65.0) (2026-09-09)


### Features

* add stop location sharing endpoint for chats ([2d9965a](https://github.com/linq-team/linq-node/commit/2d9965a7d3741b104b824eb21c424bd30ff581e2))

## [0.64.0](https://github.com/linq-team/linq-node/compare/v0.63.0...v0.64.0) (2026-09-09)


### Features

* add sticker support to media message parts ([3473e0e](https://github.com/linq-team/linq-node/commit/3473e0e907d716818f9efc0169eab63bd7a89440))

## [0.63.0](https://github.com/linq-team/linq-node/compare/v0.62.0...v0.63.0) (2026-09-08)


### Features

* add contact card delete operation support ([3e5ad13](https://github.com/linq-team/linq-node/commit/3e5ad13405c9b380ed87a8adb4981a9280151346))


### Bug Fixes

* clarify chat service field reflects message transport history ([3e5ad13](https://github.com/linq-team/linq-node/commit/3e5ad13405c9b380ed87a8adb4981a9280151346))

## [0.62.0](https://github.com/linq-team/linq-node/compare/v0.61.0...v0.62.0) (2026-09-06)


### Features

* add app identity override for card updates on zero-day-retention lines ([e7b5ac0](https://github.com/linq-team/linq-node/commit/e7b5ac031b2ce6f1f961322169eed10eb922bf4f))

## [0.61.0](https://github.com/linq-team/linq-node/compare/v0.60.0...v0.61.0) (2026-09-06)


### Features

* add zero_retention field to message edited webhook ([b66455f](https://github.com/linq-team/linq-node/commit/b66455f13d1d2619d9bf48bacacbcf4b98e1709b))

## [0.60.0](https://github.com/linq-team/linq-node/compare/v0.59.0...v0.60.0) (2026-09-06)


### Features

* add zero_retention field to poll webhooks and update add options docs ([01a8343](https://github.com/linq-team/linq-node/commit/01a8343564ce0a1335fffc5ebe33f6fd5488d18b))

## [0.59.0](https://github.com/linq-team/linq-node/compare/v0.58.0...v0.59.0) (2026-09-05)


### Features

* add zero_retention field to message responses ([f624d1c](https://github.com/linq-team/linq-node/commit/f624d1cf46613b60dfd5b9147b98cc1fa248138e))

## [0.58.0](https://github.com/linq-team/linq-node/compare/v0.57.0...v0.58.0) (2026-09-05)


### Features

* add sticker reactions and placement adjustment ([5f243d4](https://github.com/linq-team/linq-node/commit/5f243d4c3bdf1157085780030342f97e149ef60d))

## [0.57.0](https://github.com/linq-team/linq-node/compare/v0.56.0...v0.57.0) (2026-09-04)


### Features

* expand app_clip part to support any registered app clip ([f17fa8a](https://github.com/linq-team/linq-node/commit/f17fa8a9d2c9203b1bb039b9876b0abd32dee740))

## [0.56.0](https://github.com/linq-team/linq-node/compare/v0.55.2...v0.56.0) (2026-09-02)


### Features

* add webhook events for connections, location sharing, and payments ([79c18b5](https://github.com/linq-team/linq-node/commit/79c18b5f74f88ef7b21b405772e2d410b50b0ee6))

## [0.55.2](https://github.com/linq-team/linq-node/compare/v0.55.1...v0.55.2) (2026-09-02)


### Bug Fixes

* clarify ephemeral message retention behavior and metadata handling ([e52e5dd](https://github.com/linq-team/linq-node/commit/e52e5dd8aa4ad7e8b47bd36171b6501b8b89633f))

## [0.55.1](https://github.com/linq-team/linq-node/compare/v0.55.0...v0.55.1) (2026-09-01)


### Bug Fixes

* clarify ephemeral message and attachment retention windows ([9eee1d8](https://github.com/linq-team/linq-node/commit/9eee1d83b81a141c5971fff2872cb442047b6eb2))

## [0.55.0](https://github.com/linq-team/linq-node/compare/v0.54.0...v0.55.0) (2026-09-01)


### Features

* add metadata and merchant fields to payment handle response ([768c8d3](https://github.com/linq-team/linq-node/commit/768c8d31e6a6851569cb5e19ee4dfa4182ae9607))

## [0.54.0](https://github.com/linq-team/linq-node/compare/v0.53.1...v0.54.0) (2026-09-01)


### Features

* add contact card received webhook event ([e7fab84](https://github.com/linq-team/linq-node/commit/e7fab842b5a132e3aaf0525ba7cb1de8f4668095))

## [0.53.1](https://github.com/linq-team/linq-node/compare/v0.53.0...v0.53.1) (2026-09-01)


### Bug Fixes

* update documentation links to include imessage channel path ([6a87104](https://github.com/linq-team/linq-node/commit/6a871047b72ee1d43d07da1c28fbae8c6a7950ba))

## [0.53.0](https://github.com/linq-team/linq-node/compare/v0.52.0...v0.53.0) (2026-09-01)


### Features

* add optional caption field to app clip card button ([d7a4b56](https://github.com/linq-team/linq-node/commit/d7a4b56f76c1eac72a0ea6c2b40c5f914f0eee51))

## [0.52.0](https://github.com/linq-team/linq-node/compare/v0.51.1...v0.52.0) (2026-09-01)


### Features

* add mentions array to text parts, deprecate singular mention fields ([9dfff15](https://github.com/linq-team/linq-node/commit/9dfff150237bbef3641621e8bbe1f9072cf5554e))

## [0.51.1](https://github.com/linq-team/linq-node/compare/v0.51.0...v0.51.1) (2026-08-31)


### Documentation

* clarify backstop behavior for ephemeral message storage ([861736a](https://github.com/linq-team/linq-node/commit/861736a85e21f3b944a2845b0ae5c351d701c5af))

## [0.51.0](https://github.com/linq-team/linq-node/compare/v0.50.1...v0.51.0) (2026-08-28)


### Features

* add discount support with coupons and promotion codes ([2ff080a](https://github.com/linq-team/linq-node/commit/2ff080a05698486bea68ec4ad83f7771896563c2))

## [0.50.1](https://github.com/linq-team/linq-node/compare/v0.50.0...v0.50.1) (2026-08-28)


### Bug Fixes

* simplify mention fields in text parts, remove mentions array ([198ffaa](https://github.com/linq-team/linq-node/commit/198ffaab87b415ccaa62e02dd201887bf8ab5801))

## [0.50.0](https://github.com/linq-team/linq-node/compare/v0.49.1...v0.50.0) (2026-08-28)


### Features

* support multiple mentions per message part ([5754238](https://github.com/linq-team/linq-node/commit/575423865e3ecf821cf52a4c8e9e798482b28dc6))

## [0.49.1](https://github.com/linq-team/linq-node/compare/v0.49.0...v0.49.1) (2026-08-27)


### Bug Fixes

* clarify reputation audit rate limiting and response behavior ([60794c4](https://github.com/linq-team/linq-node/commit/60794c4bbbc5b93319539581cf1685a98b8e0f72))

## [0.49.0](https://github.com/linq-team/linq-node/compare/v0.48.0...v0.49.0) (2026-08-27)


### Features

* add image_url field to app clip card configuration ([4b6eed2](https://github.com/linq-team/linq-node/commit/4b6eed2f459cb5759c48f202cbfacb3d7fce4358))

## [0.48.0](https://github.com/linq-team/linq-node/compare/v0.47.1...v0.48.0) (2026-08-27)


### Features

* add Link wallet payment support ([b617054](https://github.com/linq-team/linq-node/commit/b6170543ed30628198d2fda0f6ae970f7c0b9ab5))

## [0.47.1](https://github.com/linq-team/linq-node/compare/v0.47.0...v0.47.1) (2026-08-26)


### Bug Fixes

* add 503 response documentation to send message endpoint ([7d7b181](https://github.com/linq-team/linq-node/commit/7d7b1814dd6f3a78fdb2fd5c10a195d445494ef9))

## [0.47.0](https://github.com/linq-team/linq-node/compare/v0.46.0...v0.47.0) (2026-08-26)


### Features

* add chat.background_update_failed webhook event ([0484ccd](https://github.com/linq-team/linq-node/commit/0484ccd4ecd42638dcc660bd3b1ab081a27f7021))

## [0.46.0](https://github.com/linq-team/linq-node/compare/v0.45.0...v0.46.0) (2026-08-25)


### Features

* add contact_card.received webhook event ([af5feb2](https://github.com/linq-team/linq-node/commit/af5feb20a698cfec66ba6da64ea08097dfe8abdb))

## [0.45.0](https://github.com/linq-team/linq-node/compare/v0.44.3...v0.45.0) (2026-08-24)


### Features

* add location sharing webhook metadata and request validation ([bcadf8c](https://github.com/linq-team/linq-node/commit/bcadf8cf5297c7489e86ab95a421576842b179c1))

## [0.44.3](https://github.com/linq-team/linq-node/compare/v0.44.2...v0.44.3) (2026-08-20)


### Documentation

* clarify transcript background field requirements and examples ([c400402](https://github.com/linq-team/linq-node/commit/c400402cb24e171562a927af18d75a04d6373443))

## [0.44.2](https://github.com/linq-team/linq-node/compare/v0.44.1...v0.44.2) (2026-08-20)


### Bug Fixes

* clarify background color variant requirements and valid styles ([756db06](https://github.com/linq-team/linq-node/commit/756db063c8295b1b890ee8898fb63cfc88674189))

## [0.44.1](https://github.com/linq-team/linq-node/compare/v0.44.0...v0.44.1) (2026-08-20)


### Documentation

* clarify experiences endpoint as authoritative api reference ([c8226ac](https://github.com/linq-team/linq-node/commit/c8226ac84a5c84825dcd1ed492a6b545c5b572a6))

## [0.44.0](https://github.com/linq-team/linq-node/compare/v0.43.0...v0.44.0) (2026-08-20)


### Features

* add mention and mention_range fields to message text parts ([f81d75e](https://github.com/linq-team/linq-node/commit/f81d75e0094559b93ea9b858e11fb831d4e0f55e))

## [0.43.0](https://github.com/linq-team/linq-node/compare/v0.42.2...v0.43.0) (2026-08-20)


### Features

* clarify text decoration and mention behavior across recipient types ([cb101ac](https://github.com/linq-team/linq-node/commit/cb101ac10fc22b38dc53250f1c1ffc2b7dbb0fcc))

## [0.42.2](https://github.com/linq-team/linq-node/compare/v0.42.1...v0.42.2) (2026-08-19)


### Bug Fixes

* clarify 409 errors for mention targets no longer in chat ([8a84dfd](https://github.com/linq-team/linq-node/commit/8a84dfd6fffe2c8826ca8ca9d431a915bb8887d7))

## [0.42.1](https://github.com/linq-team/linq-node/compare/v0.42.0...v0.42.1) (2026-08-19)


### Bug Fixes

* update card preview image url examples ([481dad1](https://github.com/linq-team/linq-node/commit/481dad1577a06ba8cf6574216ee0a5d624e81d13))

## [0.42.0](https://github.com/linq-team/linq-node/compare/v0.41.1...v0.42.0) (2026-08-19)


### Features

* add apple pay app clip payment card support ([bbb42a3](https://github.com/linq-team/linq-node/commit/bbb42a34a34e35b14b3ea53da4c2a8762ce4af56))

## [0.41.1](https://github.com/linq-team/linq-node/compare/v0.41.0...v0.41.1) (2026-08-18)


### Bug Fixes

* clarify poll option creator and update sender semantics ([ea195c4](https://github.com/linq-team/linq-node/commit/ea195c4341ef160d8d092e30353e1b0c588ea9aa))

## [0.41.0](https://github.com/linq-team/linq-node/compare/v0.40.0...v0.41.0) (2026-08-18)


### Features

* add chat.background_update_failed webhook event ([ce1d2c6](https://github.com/linq-team/linq-node/commit/ce1d2c6b303f99f940cab5a3a8293f493494db8e))

## [0.40.0](https://github.com/linq-team/linq-node/compare/v0.39.4...v0.40.0) (2026-08-17)


### Features

* add 409 conflict responses for mention and chat availability errors ([24b8dca](https://github.com/linq-team/linq-node/commit/24b8dcacc9272932e9a160392e5964b70df372ac))

## [0.39.4](https://github.com/linq-team/linq-node/compare/v0.39.3...v0.39.4) (2026-08-17)


### Bug Fixes

* clarify health check guidance for conversations and volume ([9ba5ebf](https://github.com/linq-team/linq-node/commit/9ba5ebf91f74ecc628fdb4984195e248dd8ea73d))

## [0.39.3](https://github.com/linq-team/linq-node/compare/v0.39.2...v0.39.3) (2026-08-17)


### Bug Fixes

* clarify poll webhook added_options field behavior ([7e9ad29](https://github.com/linq-team/linq-node/commit/7e9ad2927d49cf7401a2436b2a40137f4277bbc5))

## [0.39.2](https://github.com/linq-team/linq-node/compare/v0.39.1...v0.39.2) (2026-08-15)


### Bug Fixes

* **mcp-server:** drop the unused jq-web dependency ([#127](https://github.com/linq-team/linq-node/issues/127)) ([3231420](https://github.com/linq-team/linq-node/commit/32314209e71aa89268c8566c1944849b69eb1ef4))

## [0.39.1](https://github.com/linq-team/linq-node/compare/v0.39.0...v0.39.1) (2026-08-15)


### Bug Fixes

* **mcp-server:** serve jq-web from cdn.linqapp.com instead of stainless-api ([#124](https://github.com/linq-team/linq-node/issues/124)) ([705a775](https://github.com/linq-team/linq-node/commit/705a775b7c13671215c57f8227d119cf5f917c33))

## [0.39.0](https://github.com/linq-team/linq-node/compare/v0.38.1...v0.39.0) (2026-08-14)


### Features

* add chat background and poll features ([562dc8d](https://github.com/linq-team/linq-node/commit/562dc8dd954530102a3e40f3e10d2c86d8656e8d))

## [0.38.1](https://github.com/linq-team/linq-node/compare/v0.38.0...v0.38.1) (2026-08-14)


### Bug Fixes

* clarify chat health status guidance and opt-out behavior ([9a1f3ee](https://github.com/linq-team/linq-node/commit/9a1f3ee15143d3b2743ff1a25f3aa0774da74a47))

## [0.38.0](https://github.com/linq-team/linq-node/compare/v0.37.1...v0.38.0) (2026-08-14)


### Features

* add 403 error responses for ineligible phone numbers ([1c350e1](https://github.com/linq-team/linq-node/commit/1c350e1bac2a691975c9dbdabedecce7d8d4acce))

## [0.37.1](https://github.com/linq-team/linq-node/compare/v0.37.0...v0.37.1) (2026-08-13)


### Bug Fixes

* clarify address format requirements for messaging checks ([bda9bb0](https://github.com/linq-team/linq-node/commit/bda9bb0c0ffa6d3022dcf63f1c74566b3b26c325))

## [0.37.0](https://github.com/linq-team/linq-node/compare/v0.36.1...v0.37.0) (2026-08-13)


### Features

* add detailed 503 errors and response fields for capability checks ([eda6a4a](https://github.com/linq-team/linq-node/commit/eda6a4a70b0c488e0f9f802084e98c3f728e384f))

## [0.36.1](https://github.com/linq-team/linq-node/compare/v0.36.0...v0.36.1) (2026-08-12)


### Chores

* reorder language examples in api documentation ([63795ce](https://github.com/linq-team/linq-node/commit/63795cec7854e31512a481b2ef4a32c7b9bfb90d))


### Documentation

* add parameter descriptions for phone number audit endpoints ([63795ce](https://github.com/linq-team/linq-node/commit/63795cec7854e31512a481b2ef4a32c7b9bfb90d))

## [0.36.0](https://github.com/linq-team/linq-node/compare/v0.35.1...v0.36.0) (2026-08-12)


### Features

* add experiences api for native imessage cards ([5659895](https://github.com/linq-team/linq-node/commit/5659895f4c79f83f1e3fda3c094a5127301b9312))
* add line reputation audit endpoints and report types ([5659895](https://github.com/linq-team/linq-node/commit/5659895f4c79f83f1e3fda3c094a5127301b9312))
* rename agentkit to experience in card api ([5659895](https://github.com/linq-team/linq-node/commit/5659895f4c79f83f1e3fda3c094a5127301b9312))


### Bug Fixes

* add example responses and parameter descriptions to experiences endpoints ([5659895](https://github.com/linq-team/linq-node/commit/5659895f4c79f83f1e3fda3c094a5127301b9312))
* clarify api endpoints in documentation examples ([5659895](https://github.com/linq-team/linq-node/commit/5659895f4c79f83f1e3fda3c094a5127301b9312))

## [0.35.1](https://github.com/linq-team/linq-node/compare/v0.35.0...v0.35.1) (2026-08-10)


### Chores

* reorder sdk code examples by language ([7fdd4a2](https://github.com/linq-team/linq-node/commit/7fdd4a2488c2d022bc744ba499bfe7441e44894c))

## [0.35.0](https://github.com/linq-team/linq-node/compare/v0.34.0...v0.35.0) (2026-08-10)


### Features

* add blocked handles api for managing inbound message filtering ([4b16792](https://github.com/linq-team/linq-node/commit/4b16792a99e2956cfa2ef9fee5f3156b172aaa5c))
* add diagnostic fields to message failure webhook events ([4b16792](https://github.com/linq-team/linq-node/commit/4b16792a99e2956cfa2ef9fee5f3156b172aaa5c))
* regenerate SDKs from updated API spec ([4b16792](https://github.com/linq-team/linq-node/commit/4b16792a99e2956cfa2ef9fee5f3156b172aaa5c))


### Bug Fixes

* clarify opted-out status clearing behavior in chat health ([4b16792](https://github.com/linq-team/linq-node/commit/4b16792a99e2956cfa2ef9fee5f3156b172aaa5c))
* clarify stop keyword behavior and matching rules ([4b16792](https://github.com/linq-team/linq-node/commit/4b16792a99e2956cfa2ef9fee5f3156b172aaa5c))
* clarify stop keyword behavior for multi-chat replies ([4b16792](https://github.com/linq-team/linq-node/commit/4b16792a99e2956cfa2ef9fee5f3156b172aaa5c))
* expand webhook error code documentation for failure events ([4b16792](https://github.com/linq-team/linq-node/commit/4b16792a99e2956cfa2ef9fee5f3156b172aaa5c))


### Documentation

* clarify presigned url behavior and configuration ([4b16792](https://github.com/linq-team/linq-node/commit/4b16792a99e2956cfa2ef9fee5f3156b172aaa5c))

## [0.34.0](https://github.com/linq-team/linq-node/compare/v0.33.1...v0.34.0) (2026-08-05)


### Features

* add blocked handles api for message filtering ([6f0dd0b](https://github.com/linq-team/linq-node/commit/6f0dd0ba6bc16a9e0e5ef531e70753b49a944aee))

## [0.33.1](https://github.com/linq-team/linq-node/compare/v0.33.0...v0.33.1) (2026-08-04)


### Bug Fixes

* flatten poll subresources to avoid go compile errors ([bbc72a4](https://github.com/linq-team/linq-node/commit/bbc72a41cc22a04ce5af33c9378c03394a547382))

## [0.33.0](https://github.com/linq-team/linq-node/compare/v0.32.1...v0.33.0) (2026-08-04)


### Features

* add action field to message content for in-app experiences ([3d72197](https://github.com/linq-team/linq-node/commit/3d72197fd2e95680341decbba72a40ecd17daa5c))
* add agentcard payment provider api ([3d72197](https://github.com/linq-team/linq-node/commit/3d72197fd2e95680341decbba72a40ecd17daa5c))
* add exclude_from parameter to control line selection ([3d72197](https://github.com/linq-team/linq-node/commit/3d72197fd2e95680341decbba72a40ecd17daa5c))
* add reconciled_at field to message objects ([3d72197](https://github.com/linq-team/linq-node/commit/3d72197fd2e95680341decbba72a40ecd17daa5c))
* support url-type fields in message action parameters ([3d72197](https://github.com/linq-team/linq-node/commit/3d72197fd2e95680341decbba72a40ecd17daa5c))


### Bug Fixes

* clarify contact card creation and update behavior ([3d72197](https://github.com/linq-team/linq-node/commit/3d72197fd2e95680341decbba72a40ecd17daa5c))
* clarify idempotency key behavior with deleted messages ([3d72197](https://github.com/linq-team/linq-node/commit/3d72197fd2e95680341decbba72a40ecd17daa5c))
* clarify message.failed webhook delivery behavior ([3d72197](https://github.com/linq-team/linq-node/commit/3d72197fd2e95680341decbba72a40ecd17daa5c))
* clarify opt-out keyword matching requirements for chat health ([3d72197](https://github.com/linq-team/linq-node/commit/3d72197fd2e95680341decbba72a40ecd17daa5c))

## [0.32.1](https://github.com/linq-team/linq-node/compare/v0.32.0...v0.32.1) (2026-07-27)


### Documentation

* restructure README around getting started ([#96](https://github.com/linq-team/linq-node/issues/96)) ([1c41047](https://github.com/linq-team/linq-node/commit/1c41047b8c112a1a143f87886013d05093e03478))

## [0.32.0](https://github.com/linq-team/linq-node/compare/v0.31.0...v0.32.0) (2026-07-27)


### Features

* add action field to message content for app experiences ([171757e](https://github.com/linq-team/linq-node/commit/171757e83e40a28fee7ff50c3efd1267ce8d3e9b))

## [0.31.0](https://github.com/linq-team/linq-node/compare/v0.30.0...v0.31.0) (2026-07-26)


### Features

* regenerate SDKs from updated API spec ([#92](https://github.com/linq-team/linq-node/issues/92)) ([969edb3](https://github.com/linq-team/linq-node/commit/969edb38ecac7587e86de9e81213034c3dd8a4a5))

## [0.30.0](https://github.com/linq-team/linq-node/compare/v0.29.0...v0.30.0) (2026-07-26)


### Features

* regenerate SDKs from updated API spec ([#90](https://github.com/linq-team/linq-node/issues/90)) ([488bdbb](https://github.com/linq-team/linq-node/commit/488bdbb52804456e950bc71de5df5a8fdba88dd1))

## [0.29.0](https://github.com/linq-team/linq-node/compare/v0.28.2...v0.29.0) (2026-07-24)


### Features

* add natural payment rail support with e.164 identifiers ([#86](https://github.com/linq-team/linq-node/issues/86)) ([567485d](https://github.com/linq-team/linq-node/commit/567485d1cf340d6fa37759abaf17e9daeec270de))

## [0.28.2](https://github.com/linq-team/linq-node/compare/v0.28.1...v0.28.2) (2026-07-06)


### Bug Fixes

* **mcp-server:** unblock code execute tool on modern Deno ([#84](https://github.com/linq-team/linq-node/issues/84)) ([f8bdf2d](https://github.com/linq-team/linq-node/commit/f8bdf2d6f3b737a5ede4ae62f34f556700447969))

## [0.28.1](https://github.com/linq-team/linq-node/compare/v0.28.0...v0.28.1) (2026-07-06)


### Documentation

* clarify phone line reputation status descriptions ([#82](https://github.com/linq-team/linq-node/issues/82)) ([7110051](https://github.com/linq-team/linq-node/commit/711005190d8b80f6187cba2e2ddef4bf37027498))

## [0.28.0](https://github.com/linq-team/linq-node/compare/v0.27.1...v0.28.0) (2026-06-21)


### Features

* phone line reputation + group chat icon ([#79](https://github.com/linq-team/linq-node/issues/79)) ([8964a11](https://github.com/linq-team/linq-node/commit/8964a1129bce0b216363dc9f3cd7f47a1c5c47e9))

## [0.27.1](https://github.com/linq-team/linq-node/compare/v0.27.0...v0.27.1) (2026-06-10)


### Bug Fixes

* **ci:** parse release PR number in shell, not fromJSON in env ([#73](https://github.com/linq-team/linq-node/issues/73)) ([8ce6fe2](https://github.com/linq-team/linq-node/commit/8ce6fe29defadd71b74ee4a3a4a298be6e51f09e))
* regenerate SDKs from updated API spec ([#76](https://github.com/linq-team/linq-node/issues/76)) ([1914512](https://github.com/linq-team/linq-node/commit/1914512d137a525a2b49f3c7570fd406bb7e49f8))
