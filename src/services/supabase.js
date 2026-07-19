import { createClient } from "@supabase/supabase-js";

const supabaseUrl = "https://nvofclmvensxftvtxhur.supabase.co";
const supabaseKey = "sb_publishable_VnGeH_nMiSO7pCTK05d2_Q_MdQr1ZbQ";
;

export const supabase = createClient(supabaseUrl, supabaseKey);