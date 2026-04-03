import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';
dotenv.config();

const supabaseUrl = process.env.VITE_SUPABASE_URL || '';
const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY || '';

if (!supabaseUrl || !supabaseKey) {
  console.log("Missing Supabase VITE credentials in .env");
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function run() {
  console.log("Checking existing Harassment/Ragging complaints...");
  const { data, error } = await supabase
    .from('complaints')
    .select('id, category, assigned_to')
    .in('category', ['Harassment', 'Ragging']);
    
  if (error) {
    console.error("Error fetching", error);
    return;
  }
  
  console.log(`Found ${data.length} complaints with category Harassment or Ragging.`);
  
  const toUpdate = data.filter(d => !d.assigned_to);
  console.log(`Of those, ${toUpdate.length} have assigned_to as null.`);
  
  if (toUpdate.length > 0) {
    console.log("Updating them to assigned_to = 'discipline'...");
    const { error: updateError } = await supabase
      .from('complaints')
      .update({ assigned_to: 'discipline' })
      .in('category', ['Harassment', 'Ragging'])
      .is('assigned_to', null);
      
    if (updateError) {
      console.error("Error updating", updateError);
    } else {
      console.log("Update successful");
    }
  }
}

run();
