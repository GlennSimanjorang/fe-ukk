/**
 * Camera Utilities
 * HTML5 MediaDevices API helpers for camera access and frame capture
 */

/**
 * Request camera permission and get MediaStream
 */
export async function requestCameraStream(
  options?: {
    facingMode?: 'user' | 'environment';
    width?: number;
    height?: number;
  }
): Promise<MediaStream> {
  try {
    const constraints: MediaStreamConstraints = {
      video: {
        facingMode: options?.facingMode ?? 'environment',
        width: options?.width ? { ideal: options.width } : undefined,
        height: options?.height ? { ideal: options.height } : undefined,
      },
      audio: false,
    };

    const stream = await navigator.mediaDevices.getUserMedia(constraints);
    return stream;
  } catch (error) {
    if (error instanceof DOMException) {
      if (error.name === 'NotAllowedError') {
        throw new Error('Camera permission denied by user');
      }
      if (error.name === 'NotFoundError') {
        throw new Error('No camera device found');
      }
      if (error.name === 'NotReadableError') {
        throw new Error('Camera is already in use by another application');
      }
    }
    throw new Error(`Failed to access camera: ${(error as Error).message}`);
  }
}

/**
 * Stop camera stream and release resources
 */
export function stopCameraStream(stream: MediaStream): void {
  stream.getTracks().forEach((track) => {
    track.stop();
  });
}

/**
 * Capture current frame from video element as Blob
 */
export function captureFrameAsBlob(
  videoElement: HTMLVideoElement,
  options?: {
    width?: number;
    height?: number;
    quality?: number; // 0-1 for JPEG
  }
): Promise<Blob | null> {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');

  if (!ctx) {
    console.error('Failed to get canvas context');
    return Promise.resolve(null);
  }

  // Use video dimensions or custom dimensions
  const width = options?.width ?? videoElement.videoWidth;
  const height = options?.height ?? videoElement.videoHeight;

  canvas.width = width;
  canvas.height = height;

  // Draw current frame
  ctx.drawImage(videoElement, 0, 0, width, height);

  // Return as Blob (we'll convert via toBlob asynchronously)
  return new Promise<Blob | null>((resolve) => {
    canvas.toBlob(
      (blob) => {
        resolve(blob);
      },
      'image/jpeg',
      options?.quality ?? 0.8
    );
  });
}

/**
 * Async version: Capture frame and return Blob
 */
export async function captureFrameAsBlobAsync(
  videoElement: HTMLVideoElement,
  options?: {
    width?: number;
    height?: number;
    quality?: number;
  }
): Promise<Blob> {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');

  if (!ctx) {
    throw new Error('Failed to get canvas context');
  }

  const width = options?.width ?? videoElement.videoWidth;
  const height = options?.height ?? videoElement.videoHeight;

  canvas.width = width;
  canvas.height = height;
  ctx.drawImage(videoElement, 0, 0, width, height);

  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) {
          resolve(blob);
        } else {
          reject(new Error('Failed to capture frame as blob'));
        }
      },
      'image/jpeg',
      options?.quality ?? 0.8
    );
  });
}

/**
 * Check if camera permissions are already granted
 */
export async function checkCameraPermission(): Promise<'granted' | 'denied' | 'prompt'> {
  try {
    const permission = await navigator.permissions.query({ name: 'camera' as PermissionName });
    return permission.state as 'granted' | 'denied' | 'prompt';
  } catch {
    // Fallback if permissions API not supported
    return 'prompt';
  }
}
