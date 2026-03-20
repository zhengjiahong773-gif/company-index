const { createClient } = require('@supabase/supabase-js');
const { v4: uuidv4 } = require('uuid');

const SUPABASE_URL = 'https://你的项目ID.supabase.co';
const SUPABASE_KEY = '你的anon public key';
const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

module.exports = async (req, res) => {
  try {
    // Vercel的Serverless函数接收文件的方式
    const file = req.files?.file;
    if (!file) {
      return res.status(400).json({ success: false, message: '请选择要上传的图片' });
    }

    // 生成唯一文件名
    const fileName = `${uuidv4()}-${file.name.replace(/\s+/g, '-')}`;
    const filePath = `content/${fileName}`;

    // 上传到Supabase Storage
    const { data, error } = await supabase
      .storage
      .from('content-images')
      .upload(filePath, file.data, {
        contentType: file.mimetype,
        upsert: false
      });

    if (error) throw error;

    res.status(200).json({
      success: true,
      path: data.path,
      url: `${SUPABASE_URL}/storage/v1/object/public/content-images/${data.path}`
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};