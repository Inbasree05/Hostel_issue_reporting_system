import React, { useState } from 'react';

const ErrorAlert = ({ message, onClose }) => {
  return (
    <div className="alert alert-error">
      <span>{message}</span>
      <button onClick={onClose} className="alert-close">✕</button>
    </div>
  );
};

export default ErrorAlert;
