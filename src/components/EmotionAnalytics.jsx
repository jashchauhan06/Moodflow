import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  BarElement
} from 'chart.js/auto';
import { Line, Bar } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend
);

const EmotionAnalytics = ({ chatHistory }) => {
  const [emotionTrends, setEmotionTrends] = useState({
    labels: [],
    datasets: []
  });
  const [emotionDistribution, setEmotionDistribution] = useState({
    labels: [],
    datasets: []
  });

  useEffect(() => {
    if (!chatHistory.length) return;

    // Process emotion trends
    const emotions = chatHistory.map(msg => ({
      emotion: msg.emotion || 'neutral',
      timestamp: new Date(msg.timestamp).toLocaleTimeString()
    }));

    const emotionCounts = {
      happy: 0,
      sad: 0,
      angry: 0,
      neutral: 0,
      surprised: 0
    };

    emotions.forEach(e => {
      emotionCounts[e.emotion]++;
    });

    // Update emotion trends data
    setEmotionTrends({
      labels: emotions.map(e => e.timestamp),
      datasets: [
        {
          label: 'Emotion Timeline',
          data: emotions.map(e => {
            switch (e.emotion) {
              case 'happy': return 1;
              case 'neutral': return 0;
              case 'sad': return -0.5;
              case 'angry': return -1;
              case 'surprised': return 0.5;
              default: return 0;
            }
          }),
          borderColor: 'rgb(75, 192, 192)',
          tension: 0.4
        }
      ]
    });

    // Update emotion distribution data
    setEmotionDistribution({
      labels: Object.keys(emotionCounts),
      datasets: [
        {
          label: 'Emotion Distribution',
          data: Object.values(emotionCounts),
          backgroundColor: [
            'rgba(75, 192, 192, 0.6)',
            'rgba(255, 99, 132, 0.6)',
            'rgba(255, 159, 64, 0.6)',
            'rgba(201, 203, 207, 0.6)',
            'rgba(167, 139, 250, 0.6)'
          ]
        }
      ]
    });
  }, [chatHistory]);

  return (
    <motion.div
      className="emotion-analytics"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <h3>Emotion Analytics</h3>
      
      <div className="analytics-grid">
        <div className="chart-container">
          <h4>Emotion Timeline</h4>
          <Line
            data={emotionTrends}
            options={{
              responsive: true,
              scales: {
                y: {
                  beginAtZero: true,
                  max: 1,
                  min: -1,
                  ticks: {
                    callback: value => {
                      switch (value) {
                        case 1: return 'Happy';
                        case 0: return 'Neutral';
                        case -0.5: return 'Sad';
                        case -1: return 'Angry';
                        case 0.5: return 'Surprised';
                        default: return '';
                      }
                    }
                  }
                }
              }
            }}
          />
        </div>

        <div className="chart-container">
          <h4>Emotion Distribution</h4>
          <Bar
            data={emotionDistribution}
            options={{
              responsive: true,
              plugins: {
                legend: {
                  display: false
                }
              }
            }}
          />
        </div>

        <div className="stats-container">
          <h4>Session Statistics</h4>
          <div className="stat-grid">
            {Object.entries(emotionDistribution.datasets[0]?.data || {}).map(([index, count], i) => (
              <div key={emotionDistribution.labels[index]} className="stat-item">
                <span className="stat-label">{emotionDistribution.labels[index]}</span>
                <span className="stat-value">{count}</span>
                <span className="stat-percentage">
                  {((count / chatHistory.length) * 100).toFixed(1)}%
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default EmotionAnalytics; 