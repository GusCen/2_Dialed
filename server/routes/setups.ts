import express from 'express';
import { getCollection, saveCollection } from '../db';

const router = express.Router();

// We'll use the same SavedSetup type structure as the frontend
interface SavedSetup {
  id: string;
  userId: string;
  name: string;
  date: string;
  formData: any;
  rating?: number;
  feedback?: string;
}

router.get('/:userId', (req, res) => {
  const { userId } = req.params;
  const setups = getCollection<SavedSetup>('setups');
  const userSetups = setups.filter(s => s.userId === userId);
  res.json(userSetups);
});

router.post('/', (req, res) => {
  const setup = req.body;
  if (!setup.userId || !setup.id) {
    return res.status(400).json({ error: 'Invalid setup data' });
  }

  const setups = getCollection<SavedSetup>('setups');
  setups.push(setup);
  saveCollection('setups', setups);

  res.json(setup);
});

router.delete('/:id', (req, res) => {
  const { id } = req.params;
  let setups = getCollection<SavedSetup>('setups');
  setups = setups.filter(s => s.id !== id);
  saveCollection('setups', setups);
  res.json({ success: true });
});

router.put('/:id', (req, res) => {
    const { id } = req.params;
    const updates = req.body;
    
    let setups = getCollection<SavedSetup>('setups');
    const index = setups.findIndex(s => s.id === id);
    
    if (index !== -1) {
        setups[index] = { ...setups[index], ...updates };
        saveCollection('setups', setups);
        res.json(setups[index]);
    } else {
        res.status(404).json({ error: 'Setup not found' });
    }
});

export default router;
