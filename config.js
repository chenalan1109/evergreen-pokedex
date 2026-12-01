// Supabase 連線設定。anon key 是公開金鑰，本來就會放在前端，權限由資料庫的 RLS 規則控制。
// 兩個都留空時，網站只讀 data.json，「提建議」按鈕會停用。
window.MV_CONFIG = {
  SUPABASE_URL: "",
  SUPABASE_ANON_KEY: ""
};
