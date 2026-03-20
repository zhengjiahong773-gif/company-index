const { createClient } = require('@supabase/supabase-js');

// 替换为你的Supabase配置
const SUPABASE_URL = 'https://你的项目ID.supabase.co';
const SUPABASE_KEY = '你的anon public key';
const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

module.exports = async (req, res) => {
  try {
    // 获取所有内容，按创建时间倒序
    const { data, error } = await supabase
      .from('content')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;

    // 拼接图片完整URL
    const result = data.map(item => ({
      ...item,
      image_url: item.image_path 
        ? `${SUPABASE_URL}/storage/v1/object/public/content-images/${item.image_path}`
        : null
    }));

    res.status(200).json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};