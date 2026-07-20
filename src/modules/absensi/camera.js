import * as faceapi from 'face-api.js';

// Use a fast CDN for development, but in production we should host models locally in /public/models
const MODEL_URL = 'https://cdn.jsdelivr.net/gh/justadudewhohacks/face-api.js@master/weights';

export const loadFaceApiModels = async () => {
  try {
    await Promise.all([
      faceapi.nets.ssdMobilenetv1.loadFromUri(MODEL_URL),
      faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL),
      faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL)
    ]);
    console.log('Face API Models loaded successfully');
    return true;
  } catch (error) {
    console.error('Error loading Face API models:', error);
    return false;
  }
};

export const startCamera = async (videoElement) => {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: {
        facingMode: 'user',
        width: { ideal: 640 },
        height: { ideal: 480 }
      },
      audio: false
    });
    videoElement.srcObject = stream;
    return new Promise((resolve) => {
      videoElement.onloadedmetadata = () => {
        videoElement.play();
        resolve(true);
      };
    });
  } catch (error) {
    console.error('Camera access denied or unavailable:', error);
    throw new Error('Tidak dapat mengakses kamera. Pastikan izin kamera diberikan.');
  }
};

export const stopCamera = (videoElement) => {
  if (videoElement && videoElement.srcObject) {
    const tracks = videoElement.srcObject.getTracks();
    tracks.forEach(track => track.stop());
    videoElement.srcObject = null;
  }
};

/**
 * Detect face and return descriptor for comparison
 */
export const detectFaceDescriptor = async (videoOrImageElement) => {
  const detection = await faceapi.detectSingleFace(videoOrImageElement)
    .withFaceLandmarks()
    .withFaceDescriptor();
    
  return detection ? detection.descriptor : null;
};

/**
 * Compare two face descriptors and return a confidence score (0-100%)
 * The closer the distance is to 0, the more similar the faces are.
 */
export const compareFaces = (descriptor1, descriptor2) => {
  if (!descriptor1 || !descriptor2) return 0;
  
  // faceapi.euclideanDistance returns a distance. Generally < 0.6 is a good match.
  const distance = faceapi.euclideanDistance(descriptor1, descriptor2);
  
  // Convert distance to a percentage (rough approximation)
  // If distance >= 1.0, confidence is 0%
  // If distance == 0, confidence is 100%
  let matchPercentage = (1 - distance) * 100;
  if (matchPercentage < 0) matchPercentage = 0;
  if (matchPercentage > 100) matchPercentage = 100;
  
  return {
    isMatch: distance < 0.55, // 0.55 threshold is quite strict for face-api
    distance: distance,
    confidence: matchPercentage
  };
};

/**
 * Capture current frame from video to a Data URL (JPEG)
 */
export const captureImage = (videoElement) => {
  const canvas = document.createElement('canvas');
  canvas.width = videoElement.videoWidth;
  canvas.height = videoElement.videoHeight;
  const ctx = canvas.getContext('2d');
  ctx.drawImage(videoElement, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL('image/jpeg', 0.8);
};
