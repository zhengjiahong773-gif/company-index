const { createClient } = require('@supabase/supabase-js');

const SUPABASE_URL = 'https://你的项目ID.supabase.co';
const SUPABASE_KEY = '你的anon public key';
const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

module.exports = async (req, res) => {
  try {
    const { id } = req.query;
    if (!id) {
      return res.status(400).json({ error: '缺少内容ID' });
    }

    // 1. 获取内容详情
    const { data: content, error } = await supabase
      .from('content')
      .select('*')
      .eq('id', id)
      .single();

    if (error) throw error;

    // 2. 点击量+1
    const { error: updateError } = await supabase
      .from('content')
      .update({ 
        click_count: content.click_count + 1,
        updated_at: new Date().toISOString()
      })
      .eq('id', id);

    if (updateError) throw updateError;

    // 3. 拼接图片URL
    const imageUrl = content.image_path 
      ? `${SUPABASE_URL}/storage/v1/object/public/content-images/${content.image_path}`
      : null;

    // 4. 返回数据
    res.status(200).json({
      ...content,
      image_url: imageUrl,
      click_count: content.click_count + 1
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};