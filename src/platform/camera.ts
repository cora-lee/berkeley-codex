import { useEffect, useRef, useState } from 'react';
import { ANALYSIS_EDGE, type PixelSample } from '../logic/photoAnalysis';

/**
 * Web stand-in for the native camera service.
 * NATIVE: AVCaptureSession + AVCapturePhotoOutput (and PHPickerViewController for the library). See NATIVE_TODO.md.
 */

/** Longest edge of a captured photo, in pixels. Enough for recognition and the card, small enough to keep in memory. */
const CAPTURE_MAX_EDGE = 1024;

export type CameraStatus = 'starting' | 'live' | 'unavailable';

/** A photo as the app keeps it, plus a small copy of its pixels for the quality check. Swift: a `UIImage`. */
export interface CapturedImage {
  url: string;
  sample: PixelSample;
}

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

  /** Grabs the current frame, or null if the camera is not running. */
  const captureFrame = (): CapturedImage | null => {
    const video = videoRef.current;
    if (!video || status !== 'live' || video.videoWidth === 0) return null;
    return capture(video, video.videoWidth, video.videoHeight);
  };

  return { videoRef, status, captureFrame };
}

/** Reads a picked image file, downscaled, as a JPEG data URL plus its pixel sample. */
export function readImageFile(file: File): Promise<CapturedImage> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      resolve(capture(img, img.naturalWidth, img.naturalHeight));
      URL.revokeObjectURL(url);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Could not read image'));
    };
    img.src = url;
  });
}

/**
 * Reads several picked files in order, one at a time to keep memory flat on a phone.
 * Files the browser can't decode (e.g. HEIC outside Safari) are skipped rather than failing the batch.
 */
export async function readImageFiles(files: File[]): Promise<CapturedImage[]> {
  const photos: CapturedImage[] = [];
  for (const file of files) {
    try {
      photos.push(await readImageFile(file));
    } catch {
      // Skip it; the rest of the selection still comes through.
    }
  }
  return photos;
}

function capture(source: CanvasImageSource, width: number, height: number): CapturedImage {
  const photo = drawToCanvas(source, width, height, CAPTURE_MAX_EDGE);
  // Sample from the kept copy so the check sees exactly the photo that gets saved.
  return { url: photo.toDataURL('image/jpeg', 0.85), sample: sampleOf(photo) };
}

function drawToCanvas(source: CanvasImageSource, width: number, height: number, maxEdge: number): HTMLCanvasElement {
  const scale = Math.min(1, maxEdge / Math.max(width, height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(width * scale));
  canvas.height = Math.max(1, Math.round(height * scale));
  const context = canvas.getContext('2d');
  if (context) {
    // Smooth downscaling: a nearest-neighbour shrink adds jagged edges that would make a blurry photo look sharp.
    context.imageSmoothingQuality = 'high';
    context.drawImage(source, 0, 0, canvas.width, canvas.height);
  }
  return canvas;
}

function sampleOf(photo: HTMLCanvasElement): PixelSample {
  const canvas = drawToCanvas(photo, photo.width, photo.height, ANALYSIS_EDGE);
  const data = canvas.getContext('2d')?.getImageData(0, 0, canvas.width, canvas.height).data ?? new Uint8ClampedArray(0);
  return { width: canvas.width, height: canvas.height, data };
}
