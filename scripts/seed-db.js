/* eslint-disable */
const path = require('path');
const Datastore = require('../node_modules/@seald-io/nedb');
const bcrypt = require('../node_modules/bcryptjs');

async function main() {
  const dataDir = path.resolve(__dirname, '../server/data');
  const users = new Datastore({ filename: path.join(dataDir, 'users.db'), autoload: true });
  const categories = new Datastore({ filename: path.join(dataDir, 'categories.db'), autoload: true });
  const links = new Datastore({ filename: path.join(dataDir, 'links.db'), autoload: true });
  users.ensureIndex({ fieldName: 'username', unique: true });
  categories.ensureIndex({ fieldName: 'user_id' });
  links.ensureIndex({ fieldName: 'user_id' });
  links.ensureIndex({ fieldName: 'category_id' });

  const username = process.argv[2] || 'wangbin';
  const count = parseInt(process.argv[3] || '100', 10);
  const now = new Date().toISOString();
  let u = await users.findOneAsync({ username });
  if (!u) {
    const hash = bcrypt.hashSync('nav12345!', 10);
    u = await users.insertAsync({ username, password_hash: hash, created_at: now });
  }
  let cat = await categories.findOneAsync({ user_id: u._id, name: '批量导入' });
  if (!cat) {
    cat = await categories.insertAsync({ name: '批量导入', sort_order: 0, user_id: u._id, created_at: now });
  }
  for (let i = 1; i <= count; i++) {
    const title = `站点 ${String(i).padStart(3, '0')}`;
    const url = `https://example.com/${String(i).padStart(3, '0')}`;
    const description = `批量导入样例 #${i}`;
    await links.insertAsync({ title, url, description, icon_url: null, icon_file: null, sort_order: i - 1, category_id: cat._id, user_id: u._id, created_at: now });
  }
  const cats = await categories.find({ user_id: u._id }).sort({ sort_order: 1 }).execAsync();
  const items = await links.find({ user_id: u._id, category_id: cat._id }).sort({ sort_order: 1 }).execAsync();
  console.log(JSON.stringify({ user: { id: u._id, username: u.username }, category: { id: cat._id, name: cat.name, count: items.length } }, null, 2));
}

main().catch(err => { console.error(err); process.exit(1); });
