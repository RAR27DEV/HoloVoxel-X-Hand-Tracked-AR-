
import React, { useEffect, useRef, useState } from 'react';
import { FilesetResolver, HandLandmarker } from '@mediapipe/tasks-vision';

const HandTracker = ({ onHandsDetected }) => {
  const videoRef = useRef(null);
  const [handLandmarker, setHandLandmarker] = useState(null);

  useEffect(() => {
    const createHandLandmarker = async () => {
      const vision = await FilesetResolver.forVisionTasks(
        "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.0/wasm"
      );
      const handLandmarker = await HandLandmarker.createFromOptions(vision, {
        baseOptions: {
          modelAssetPath: `https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task`,
          delegate: "GPU"
        },
        runningMode: "VIDEO",
        numHands: 2,
        minHandDetectionConfidence: 0.3,
        minHandPresenceConfidence: 0.3,
        minTrackingConfidence: 0.3
      });
      setHandLandmarker(handLandmarker);
    };

    createHandLandmarker();
  }, []);

  useEffect(() => {
    if (handLandmarker && videoRef.current) {
      const video = videoRef.current;
      const enableCam = async () => {
        try {
          const stream = await navigator.mediaDevices.getUserMedia({
            video: {
              width: { ideal: 640 },
              height: { ideal: 480 },
              facingMode: "user"
            }
          });
          video.srcObject = stream;
          video.addEventListener("loadeddata", predictWebcam);
        } catch (err) {
          console.error(err);
        }
      };

      enableCam();

      let lastVideoTime = -1;
      let requestRef;

      const predictWebcam = () => {
        if (video.videoWidth > 0 && video.videoHeight > 0 && video.currentTime !== lastVideoTime) {
          lastVideoTime = video.currentTime;
          const startTimeMs = performance.now();
          const results = handLandmarker.detectForVideo(video, startTimeMs);
          if (results.landmarks && results.landmarks.length > 0) {
            // Pass both landmarks and handedness
            onHandsDetected({
              landmarks: results.landmarks,
              handedness: results.handedness
            });
          } else {
            onHandsDetected({ landmarks: [], handedness: [] });
          }
        }
        requestRef = requestAnimationFrame(predictWebcam);
      };

      return () => {
        if (requestRef) cancelAnimationFrame(requestRef);
        if (video.srcObject) {
          video.srcObject.getTracks().forEach(track => track.stop());
        }
      }
    }
  }, [handLandmarker, onHandsDetected]);

  return (
    <div style={{ position: 'absolute', top: 0, left: 0, zIndex: 0, width: '100vw', height: '100vh' }}>
      <video
        ref={videoRef}
        autoPlay
        playsInline
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          transform: 'scaleX(-1)'
        }}
      />
    </div>
  );
};

export default HandTracker;
