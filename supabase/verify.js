import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://cqvdnpwbqngjekmfwost.supabase.co';
const SUPABASE_KEY = 'YOUR_ACTUAL_KEY'; // I will replace this in the next step with the user's key

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

async function runSetup() {
  console.log('Testing connection to:', SUPABASE_URL);
  try {
    const { data, error } = await supabase.from('promises').select('*').limit(1);
    if (error) {
      console.log('Got expected or unexpected error:', error.code, error.message);
      if (error.code === '42P01') {
         console.log('CONFIRMED: Tables do not exist yet.');
      }
    } else {
      console.log('SUCCESS: Tables already exist and are accessible.');
    }
  } catch (e) {
    console.error('Fetch failed entirely:', e.message);
  }
}

runSetup();
