# KONVA — Storage & Media Architecture

## 1. Local File & Media Capture Flows

All user-selected and captured media currently operates **strictly on-device** using Android scoped storage APIs and app-private directories. **No cloud object storage (Supabase Storage or Firebase Storage) is connected.**

### 1.1 Supported Attachment Matrix (`KonvaStateHelpers.kt` + `KonvaMediaControls.kt`)
| Context | Allowed Options (`MediaAttachmentOption`) | Android Picker / Capture Mechanism |
| :--- | :--- | :--- |
| **`POST_FEED`** | Photo, Video, Camera, Gallery (up to 6 items), Audio File | `PickVisualMedia`, `PickMultipleVisualMedia(6)`, `TakePicture`, `OpenDocument(audio/*)` |
| **`CHAT_MESSAGE`** | Photo, Video, Camera, Gallery (up to 6), Audio File, Document, Voice Note | Same as above + `OpenDocument(pdf/doc/*)` + `VoiceNoteManager` |
| **`STORY`** | Photo, Video, Camera, Gallery | `PickVisualMedia`, `PickMultipleVisualMedia(6)`, `TakePicture` |
| **`PROFILE` (Avatar / Cover)** | Image Picker | `PickVisualMedia(ImageOnly)` in `KonvaProfileScreen` |

### 1.2 `FileProvider` Configuration (`app/src/main/res/xml/file_paths.xml`)
- **Authority:** `${applicationId}.fileprovider` (`com.aistudio.kenzo.kzmwqt.fileprovider`), `exported="false"`, `grantUriPermissions="true"`.
- **Exposed Paths:**
  - `<cache-path name="camera_images" path="camera/" />` -> Temporary JPEG captures created via `KonvaCameraFileHelper.createCameraImageUri()` (`context.cacheDir/camera/konva_cam_<timestamp>.jpg`).
  - `<files-path name="voice_notes" path="voice_notes/" />` -> Recorded `.m4a` voice notes (`context.filesDir/voice_notes/konva_voice_<timestamp>.m4a`).

### 1.3 Voice Note Pipeline (`data/media/VoiceNoteManager.kt`)
- **Encoding:** `MediaRecorder` using `MediaRecorder.OutputFormat.MPEG_4` and `MediaRecorder.AudioEncoder.AAC` (min `1s` duration enforced on stop; empty/short files deleted cleanly).
- **Amplitude Sampling:** Polls `maxAmplitude` every `120ms` into normalized `0.15f..1f` bars (stored as up to 24 waveform bars in `ChatMessage.waveformBars` & serialized CSV in Room `local_messages.waveformCsv`).
- **Playback:** `MediaPlayer` with dynamic speed toggle (`1.0f`, `1.5f`, `2.0f` via `PlaybackParams` on API 23+).
- **Known Limitations:**
  1. `KonvaVoiceNotePlayer` instantiates a separate `VoiceNoteManager` inside `remember(messageId)` per chat bubble, so playing one bubble does not pause another, and the static progress indicator in UI is not animated during playback.
  2. Uses deprecated parameterless `MediaRecorder()` constructor on API 31+ (`Build.VERSION.SDK_INT >= S` branch exists? Verified: `VoiceNoteManager.kt` uses `MediaRecorder(context)` on API 31+ and `MediaRecorder()` on `< S`).

---

## 2. Image Rendering & Local Persistence

- **Image Loading (`Coil 2.7.0`):** Renders `content://` Photo Picker URIs, `FileProvider` URIs, and drawable/URL models inside `KonvaUserAvatar`, `KonvaProfileCard`, `KonvaPostCard` (`HorizontalPager` multi-image carousel), and `StoriesComponents`.
- **Persistence Limitations of `content://` URIs:**
  - `PickVisualMedia` URIs are temporary URI grants unless `takePersistableUriPermission` is invoked (which `KonvaMediaControls.kt` does **not** currently do). Storing temporary `content://` URIs in Room (`chat_wallpapers.customImageUri`, `cached_profiles.avatarUri`) will fail to load after device reboot or app restart once the temporary grant expires.
- **Unused `recent_media` Room Table:** `KonvaRoomEntities.kt` defines `RecentMediaEntity` (`localUri`, `remoteUrl`, `mimeType`, `uploadStatus`), and `KonvaRoomDatabase` creates `RecentMediaDao`, but **nothing in the codebase reads or writes `recent_media`**.
- **Simulated Upload Status:** `KonvaHybridSyncRepository` writes `uploadStatus = MediaUploadStatus.UPLOADED` locally for queued attachments without performing any multipart or signed-URL HTTP upload.

---

## 3. Target Cloud Storage Design (`API_CONFIGURATION_GUIDE.md` — Not Implemented)

`API_CONFIGURATION_GUIDE.md` specifies **Supabase Storage** for media uploads (`SUPABASE_STORAGE_BUCKET_MEDIA`, `SUPABASE_STORAGE_BUCKET_VOICE`, `SUPABASE_STORAGE_BUCKET_PLUG`), intended to operate via short-lived server-signed upload URLs from the NestJS backend. Zero Supabase client or upload code exists in the Android workspace.
