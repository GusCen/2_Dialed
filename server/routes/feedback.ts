import express from 'express';
import { v4 as uuidv4 } from 'uuid';
import { getCollection, saveCollection } from '../db';

const router = express.Router();

interface Feedback {
  id: string;
  userId?: string;
  message: string;
  rating: number;
  date: string;
}

router.post('/', (req, res) => {
  const { message, rating, userId } = req.body;
  
  if (!message || !rating) {
    return res.status(400).json({ error: 'Message and rating are required' });
  }

  const feedbackList = getCollection<Feedback>('feedback');
  
  const newFeedback: Feedback = {
    id: uuidv4(),
    userId,
    message,
    rating,
    date: new Date().toISOString()
  };

  feedbackList.push(newFeedback);
  saveCollection('feedback', feedbackList);

  res.json(newFeedback);
});

router.get('/', (req, res) => {
    // Admin endpoint to view feedback
    const feedbackList = getCollection<Feedback>('feedback');
    res.json(feedbackList);
});

export default router;
