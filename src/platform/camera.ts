import { useEffect, useRef, useState } from 'react';

/**
 * Web stand-in for the native camera service.
 * NATIVE: AVCaptureSession + AVCapturePhotoOutput (and PHPickerViewController for the library). See NATIVE_TODO.md.
 */

/** Longest edge of a captured photo, in pixels. Enough for recognition and the card, small enough to keep in memory. */
const CAPTURE_MAX_EDGE = 1024;

export type CameraStatus = 'starting' | 'live' | 'unavailable';

/** Starts the back camera while mounted; stops it on unmount. */
export function useCameraStream() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [status, setStatus] = useState<CameraStatus>('starting');

  useEffect(() => {
    let stream: MediaStream | null = null;
    let cancelled = false;
    if (!navigator.mediaDevices?.getUserMedia) {
      setStatus('unavailable');
      return;
    }
    navigator.mediaDevices
      .getUserMedia({ video: { facingMode: { ideal: 'environment' } }, audio: false })
      .then((s) => {
        if (cancelled) {
          s.getTracks().forEach((t) => t.stop());
          return;
        }
        stream = s;
        const video = videoRef.current;
        if (video) {
          video.srcObject = s;
          void video.play().catch(() => undefined);
        }
        setStatus('live');
      })
      .catch(() => setStatus('unavailable'));
    return () => {
      cancelled = true;
      stream?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  /** Grabs the current frame as a JPEG data URL, or null if the camera is not running. */
  const captureFrame = (): string | null => {
    const video = videoRef.current;
    if (!video || status !== 'live' || video.videoWidth === 0) return null;
    return drawToDataUrl(video, video.videoWidth, video.videoHeight);
  };

  return { videoRef, status, captureFrame };
}

/** Reads a picked image file, downscaled, as a JPEG data URL. */
export function readImageFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      resolve(drawToDataUrl(img, img.naturalWidth, img.naturalHeight));
      URL.revokeObjectURL(url);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Could not read image'));
    };
    img.src = url;
  });
}

function drawToDataUrl(source: CanvasImageSource, width: number, height: number): string {
  const scale = Math.min(1, CAPTURE_MAX_EDGE / Math.max(width, height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  canvas.getContext('2d')?.drawImage(source, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL('image/jpeg', 0.85);
}
