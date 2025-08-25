import React from 'react';

const Message = ({ message, isLast }) => {
  const isUser = message.role === 'user';
  const hasFile = message.file && Object.keys(message.file).length > 0;

  return (
    <div className={`message ${isUser ? 'user-message' : 'bot-message'} ${isLast ? 'last' : ''}`}>
      <div className="message-content">
        {hasFile && (
          <div className="message-with-file">
            {message.file.isImage ? (
              <div className="image-preview">
                <img 
                  src={message.file.data} 
                  alt={message.file.name}
                  className="message-image"
                />
                <span className="file-name">{message.file.name}</span>
              </div>
            ) : (
              <div className="file-preview">
                <span className="file-icon">📎</span>
                <span className="file-name">{message.file.name}</span>
              </div>
            )}
          </div>
        )}
        <p>{message.text}</p>
      </div>
    </div>
  );
};

export default Message; 