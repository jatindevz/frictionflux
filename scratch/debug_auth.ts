import { supabase } from '../lib/supabase';

async function checkAuth() {
  console.log('Auth methods:', Object.keys(supabase.auth));
  if (typeof (supabase.auth as any).signInAnonymously === 'function') {
    console.log('signInAnonymously exists!');
  } else {
    console.log('signInAnonymously does NOT exist.');
  }
}

checkAuth();
