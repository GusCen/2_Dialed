import express from 'express';
import { v4 as uuidv4 } from 'uuid';
import { getCollection, saveCollection } from '../db';

const router = express.Router();

interface User {
  id: string;
  email: string;
  password?: string; // In a real app, hash this!
  name: string;
  provider: 'email' | 'google' | 'facebook';
}

// Mock Login/Register for Email
router.post('/login', (req, res) => {
  const { email, password } = req.body;
  const users = getCollection<User>('users');
  const user = users.find(u => u.email === email && u.password === password);
  
  if (user) {
    const { password, ...userWithoutPassword } = user;
    res.json({ user: userWithoutPassword });
  } else {
    res.status(401).json({ error: 'Invalid credentials' });
  }
});

router.post('/register', (req, res) => {
  const { email, password, name } = req.body;
  const users = getCollection<User>('users');
  
  if (users.find(u => u.email === email)) {
    return res.status(400).json({ error: 'User already exists' });
  }

  const newUser: User = {
    id: uuidv4(),
    email,
    password, // Storing plain text for this demo only!
    name,
    provider: 'email'
  };

  users.push(newUser);
  saveCollection('users', users);

  const { password: _, ...userWithoutPassword } = newUser;
  res.json({ user: userWithoutPassword });
});

// OAuth URL Generators (Mock implementation for structure)
router.get('/google/url', (req, res) => {
  // In a real implementation, construct the Google OAuth URL
  // const authUrl = `https://accounts.google.com/o/oauth2/v2/auth?...`;
  res.json({ url: 'https://accounts.google.com/o/oauth2/v2/auth?client_id=MOCK_CLIENT_ID&redirect_uri=http://localhost:3000/auth/callback&response_type=code&scope=email profile' });
});

router.get('/facebook/url', (req, res) => {
  res.json({ url: 'https://www.facebook.com/v12.0/dialog/oauth?client_id=MOCK_CLIENT_ID&redirect_uri=http://localhost:3000/auth/callback&state=state_parameter_passthrough_value&scope=email' });
});

export default router;
