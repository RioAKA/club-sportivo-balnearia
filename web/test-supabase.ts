import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

async function run() {
  console.log('Testing without inner...');
  const res1 = await supabase
    .from('news')
    .select('title, sport_id, sports(slug)')
    .eq('sports.slug', 'basquet');

  console.log('Res1 error?', res1.error);
  console.log('Res1 data:', res1.data);

  console.log('\Testing with inner...');
  const res2 = await supabase
    .from('news')
    .select('title, sport_id, sport:sports!inner(slug)')
    .eq('sports.slug', 'basquet');

  console.log('Res2 error?', res2.error);
  console.log('Res2 data:', res2.data);
}

run();
