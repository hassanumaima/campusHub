import mongoose from 'mongoose';

export const getHealth = (req, res) => {
  const isConnected = mongoose.connection.readyState === 1;

  res.json({
    success: true,
    message: 'CampusHub API is running',
    database: isConnected ? 'connected' : 'disconnected',
  });
};
