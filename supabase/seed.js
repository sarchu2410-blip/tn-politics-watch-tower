import { createClient } from '@supabase/supabase-js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Replace with your actual Supabase URL and Service Role Key for seeding
const SUPABASE_URL = process.env.SUPABASE_URL || 'YOUR_SUPABASE_URL';
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_KEY || 'YOUR_SUPABASE_SERVICE_ROLE_KEY';

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

async function seed() {
  console.log('Starting seed process...');

  // 1. Seed Promises
  const promisesPath = path.join(__dirname, '../server/data/promises.json');
  if (fs.existsSync(promisesPath)) {
    const promisesData = JSON.parse(fs.readFileSync(promisesPath, 'utf-8'));
    for (const p of promisesData) {
      const { id, promise, category, status, progress_pct, target_date, notes, proof_links } = p;
      
      const { error: pError } = await supabase.from('promises').upsert({
        id, promise, category, status, progress_pct, target_date, notes
      });
      
      if (pError) console.error('Error inserting promise:', pError.message);
      
      if (proof_links && proof_links.length > 0) {
        for (const proof of proof_links) {
          const { error: proofError } = await supabase.from('promise_proofs').insert({
            promise_id: id,
            title: proof.title,
            url: proof.url,
            verified: proof.verified,
            proof_date: proof.date
          });
          if (proofError) console.error('Error inserting proof:', proofError.message);
        }
      }
    }
    console.log('Promises seeded.');
  }

  // 2. Seed Timeline
  const timelinePath = path.join(__dirname, '../server/data/timeline.json');
  if (fs.existsSync(timelinePath)) {
    const timelineData = JSON.parse(fs.readFileSync(timelinePath, 'utf-8'));
    for (const event of timelineData.milestones) {
      const { id, date, title, type, icon, category, description, significance } = event;
      const { error } = await supabase.from('timeline_events').upsert({
        id, event_date: date, title, type, icon, category, description, significance
      });
      if (error) console.error('Error inserting timeline event:', error.message);
    }
    console.log('Timeline seeded.');
  }

  console.log('Seed process finished!');
}

seed().catch(console.error);
