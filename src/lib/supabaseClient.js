import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://wbpotpiywruepexzxoet.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndicG90cGl5d3J1ZXBleHp4b2V0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDE4Mzc2NDIsImV4cCI6MjA1NzQxMzY0Mn0.yj2XriTI5xjx5s7iBVXsGasFLWHp_640T0j_DlByrFk';

export const supabase = createClient(supabaseUrl, supabaseAnonKey); 