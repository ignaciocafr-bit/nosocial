import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://yjxmjorgxoesunsjjotb.supabase.co'
const supabaseKey = 'sb_publishable_IYtH_8vGcOa0Wv6L-gzTBw_KfpFhEze'

export const supabase = createClient(supabaseUrl, supabaseKey)
