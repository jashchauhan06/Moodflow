import React, { useEffect, useRef, useState } from 'react';
import * as faceapi from 'face-api.js';
import './FaceRecognition.css';

const FaceRecognition = ({ onEmotionDetected }) => {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [isCameraOn, setIsCameraOn] = useState(false);
  const [emotions, setEmotions] = useState({
    neutral: 0,
    happy: 0,
    sad: 0,
    angry: 0,
    fearful: 0,
    disgusted: 0,
    surprised: 0
  });

  useEffect(() => {
    loadModels();
  }, []);

  const loadModels = async () => {
    try {
      console.log('Loading models...');
      await Promise.all([
        faceapi.nets.tinyFaceDetector.loadFromUri('/models'),
        faceapi.nets.faceExpressionNet.loadFromUri('/models'),
        faceapi.nets.faceLandmark68Net.loadFromUri('/models')
      ]);
      console.log('Models loaded successfully.');
    } catch (error) {
      console.error('Error loading face detection models:', error);
    }
  };

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: {
          width: 320,
          height: 240
        }
      });
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setIsCameraOn(true);
      }
    } catch (error) {
      console.error('Error accessing camera:', error);
    }
  };

  const stopCamera = () => {
    if (videoRef.current?.srcObject) {
      videoRef.current.srcObject.getTracks().forEach(track => track.stop());
      videoRef.current.srcObject = null;
      setIsCameraOn(false);
      setEmotions({
        neutral: 0,
        happy: 0,
        sad: 0,
        angry: 0,
        fearful: 0,
        disgusted: 0,
        surprised: 0
      });
    }
  };

  useEffect(() => {
    let intervalId;

    const detectFaces = async () => {
      if (!isCameraOn || !videoRef.current || !canvasRef.current) return;

      try {
        const detections = await faceapi
          .detectAllFaces(
            videoRef.current,
            new faceapi.TinyFaceDetectorOptions({
              inputSize: 320,
              scoreThreshold: 0.3
            })
          )
          .withFaceExpressions();

        if (detections && detections.length > 0) {
          const canvas = canvasRef.current;
          const displaySize = { width: 320, height: 240 };
          faceapi.matchDimensions(canvas, displaySize);

          const resizedDetections = faceapi.resizeResults(detections, displaySize);
          const ctx = canvas.getContext('2d');
          ctx.clearRect(0, 0, canvas.width, canvas.height);

          faceapi.draw.drawDetections(canvas, resizedDetections);
          faceapi.draw.drawFaceExpressions(canvas, resizedDetections);

          const expressions = detections[0].expressions;
          const newEmotions = {
            neutral: expressions.neutral || 0,
            happy: expressions.happy || 0,
            sad: expressions.sad || 0,
            angry: expressions.angry || 0,
            fearful: expressions.fearful || 0,
            disgusted: expressions.disgusted || 0,
            surprised: expressions.surprised || 0
          };

          setEmotions(newEmotions);

          // Find the dominant emotion and its confidence
          const [dominantEmotion, confidence] = Object.entries(expressions).reduce((a, b) => 
            a[1] > b[1] ? a : b
          );

          // Map face-api emotions to our emotion categories
          const emotionMap = {
            happy: 'happy',
            sad: 'sad',
            angry: 'angry',
            neutral: 'neutral',
            fearful: 'sad',
            disgusted: 'angry',
            surprised: 'surprised'
          };

          // Create the emotion object in the correct format
          const emotionData = {
            primary: emotionMap[dominantEmotion] || 'neutral',
            intensity: Math.round(confidence * 100),
            confidence: Math.round(confidence * 100)
          };

          onEmotionDetected(emotionData);
        }
      } catch (error) {
        console.error('Error in face detection:', error);
      }
    };

    if (isCameraOn) {
      intervalId = setInterval(detectFaces, 100);
    }

    return () => {
      if (intervalId) {
        clearInterval(intervalId);
      }
    };
  }, [isCameraOn, onEmotionDetected]);

  return (
    <div className="face-recognition">
      <div className="camera-container">
        <video
          ref={videoRef}
          width="320"
          height="240"
          autoPlay
          muted
          playsInline
          onLoadedMetadata={() => console.log('Video metadata loaded')}
          onPlay={() => console.log('Video started playing')}
        />
        <canvas
          ref={canvasRef}
          width="320"
          height="240"
        />
      </div>
      <button
        onClick={isCameraOn ? stopCamera : startCamera}
        className="camera-toggle"
      >
        {isCameraOn ? 'Turn Off Camera' : 'Turn On Camera'}
      </button>
      {isCameraOn && (
        <div className="emotion-stats">
          <h4>Detected Emotions:</h4>
          <ul>
            <li>neutral: {Math.round(emotions.neutral * 100)}%</li>
            <li>happy: {Math.round(emotions.happy * 100)}%</li>
            <li>sad: {Math.round(emotions.sad * 100)}%</li>
            <li>angry: {Math.round(emotions.angry * 100)}%</li>
            <li>fearful: {Math.round(emotions.fearful * 100)}%</li>
            <li>disgusted: {Math.round(emotions.disgusted * 100)}%</li>
            <li>surprised: {Math.round(emotions.surprised * 100)}%</li>
          </ul>
        </div>
      )}
    </div>
  );
};

export default FaceRecognition; 