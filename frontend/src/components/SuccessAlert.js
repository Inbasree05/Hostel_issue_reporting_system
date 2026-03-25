import React, { useState } from 'react';

const SuccessAlert = ({ message, onClose }) => {
  return (
    <div className="alert alert-success">
      <span>{message}</span>
      <button onClick={onClose} className="alert-close">✕</button>
    </div>
  );
};

export default SuccessAlert;
