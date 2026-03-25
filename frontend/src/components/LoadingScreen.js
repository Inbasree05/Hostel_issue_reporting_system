import React from 'react';
import '../App.css';

const LoadingScreen = () => {
  return (
    <div className="loading-container">
      <div className="loading-content">
        <h1>HostelHub</h1>
        <p>Loading your dashboard...</p>
        <div className="loading-spinner">
          <div className="spinner"></div>
        </div>
      </div>
    </div>
  );
};

export default LoadingScreen;
