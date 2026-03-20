const { createClient } = require('@supabase/supabase-js');
const CryptoJS = require('crypto-js');

const SUPABASE_URL = 'https://你的项目ID.supabase.co';
const SUPABASE_KEY = '你的anon public key';
const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

// 简单的token生成（实际项目建议用JWT）
function generateToken(username) {
  return CryptoJS.MD5(username + Date.now()).toString();
}

module.exports = async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({ success: false, message: '用户名或密码不能为空' });
    }

    // 查询管理员
    const { data: admin, error } = await supabase
      .from('admin')
      .select('*')
      .eq('username', username)
      .single();

    if (error) {
      return res.status(401).json({ success: false, message: '用户名不存在' });
    }

    // 验证密码（测试阶段用明文，实际项目建议用bcrypt加密）
    if (admin.password !== password) {
      return res.status(401).json({ success: false, message: '密码错误' });
    }

    // 生成token
    const token = generateToken(username);

    res.status(200).json({
      success: true,
      message: '登录成功',
      token,
      username: admin.username
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};