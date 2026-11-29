import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://tvsbeiedrwsaxsdumoyi.supabase.co';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'sb_publishable_94lCfPRT6bQqvUHdYjXpHA_hqBPiWEP';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// ID del restaurante Takemi FastFood en Supabase
export const RESTAURANTE_ID = import.meta.env.VITE_RESTAURANTE_ID || '28956fbb-4bc6-49da-9fe2-d2c7195958c5';

// ID del usuario asignado por defecto (administrador/sistema web)
export const DEFAULT_USER_ID = import.meta.env.VITE_DEFAULT_USER_ID || 'bde326ae-0392-4913-9fe8-e47a5d07996c';
