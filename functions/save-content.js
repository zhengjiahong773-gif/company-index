const { createClient } = require('@supabase/supabase-js');

const SUPABASE_URL = 'https://你的项目ID.supabase.co';
const SUPABASE_KEY = '你的anon public key';
const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

module.exports = async (req, res) => {
  try {
    const { id, title, summary, detail, click_count, image_path, action } = req.body;

    // 删除操作
    if (action === 'delete' && id) {
      const { error } = await supabase
        .from('content')
        .delete()
        .eq('id', id);

      if (error) throw error;
      return res.status(200).json({ success: true, message: '删除成功' });
    }

    // 验证必填字段
    if (!title || !detail) {
      return res.status(400).json({ success: false, message: '标题和详细内容不能为空' });
    }

    const now = new Date().toISOString();
    let result;

    // 新增内容
    if (!id) {
      const { data, error } = await supabase
        .from('content')
        .insert({
          title,
          summary: summary || '',
          detail,
          click_count: click_count || 0,
          image_path: image_path || '',
          created_at: now,
          updated_at: now
        })
        .select();

      if (error) throw error;
      result = data[0];
    } 
    // 编辑内容
    else {
      const { data, error } = await supabase
        .from('content')
        .update({
          title,
          summary: summary || '',
          detail,
          click_count: click_count || 0,
          image_path: image_path || '',
          updated_at: now
        })
        .eq('id', id)
        .select();

      if (error) throw error;
      result = data[0];
    }

    res.status(200).json({
      success: true,
      message: id ? '编辑成功' : '新增成功',
      data: result
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};