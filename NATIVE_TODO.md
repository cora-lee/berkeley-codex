# NATIVE_TODO

Everything the React prototype deliberately does not fake. Each item has a `NATIVE:` comment at its call site.

## Device APIs
- **Camera preview** — `CameraViewfinder` shows a still photo. Native: `AVCaptureSession` + `AVCaptureVideoPreviewLayer`, real tap-to-focus (`focusPointOfInterest`), real exposure readout.
- **Flash / torch** — `CameraControlButton` "FLASH" only toggles UI state. Native: `AVCaptureDevice.torchMode` / photo flash settings.
- **Photo library** — "LIBRARY" reuses the sample capture. Native: `PhotosPicker` / `PHPickerViewController`.
- **Plant identification** — `useCameraViewModel` simulates progress with a timer. Native: Core ML / Vision classifier in a `Task`, publishing real progress.
- **Location** — "FOUND · Memorial Glade" is hard-coded. Native: `CLLocationManager` + reverse geocoding against campus regions.
- **Map** — `MapPlaceholderCard`. Native: MapKit `Map` with plant annotations.

## System UI
- **Status bar / home indicator** — drawn by `DeviceFrame` for the prototype only.
- **Context menu** on post "…" button (`PostHeader`) — Share / Report / Hide. Native: `.contextMenu` or `Menu`.
- **Share sheet** on post share button (`PostActionBar`). Native: `ShareLink`.
- **Haptics** — like (double-tap and heart), shutter press, "ADD TO CODEX". Native: `.sensoryFeedback(.impact, trigger:)`.
- **Keyboard avoidance** — no text input yet (Setup screen not built).

## Notes for the port
- Spinner in `AnalysisStepRow` uses a linear rotation loop (the only non-spring animation). Native: `ProgressView()` or `.symbolEffect(.rotate)`.
- Swipe-back in `NavigationStack` is hand-built. Native: free with `NavigationStack`.
- Filled heart / bookmark icons are derived from the Figma outline paths — swap for SF Symbols `heart.fill` / `bookmark.fill` or add filled assets in Figma.
