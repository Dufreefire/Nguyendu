const TelegramBot = require('node-telegram-bot-api');
const express = require('express');
const crypto = require('crypto');
const app = express();
app.use(express.json());
app.use(require('cors')());

// --- CẤU HÌNH ---
const token = '8304686259:AAEcIznQMiZodRePMk5D9Zv84Y-tgsnCAvA';
const ADMIN_ID = 8144161968; // ID Telegram của bạn
const bot = new TelegramBot(token, {polling: true});
let db = {}; // Trong thực tế nên dùng Database (MongoDB/SQLite)

// 1. Bot Telegram: Tạo Key Random (VD: /gen 30 1) -> 30 ngày, 1 máy
bot.onText(/\/taokey (\d+) (\d+)/, (msg, match) => {
    if (msg.from.id !== ADMIN_ID) return;
    const days = parseInt(match[1]);
    const maxDev = parseInt(match[2]);
    const key = `TOOLVIP-${crypto.randomBytes(2).toString('hex').toUpperCase()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
    
    const expire = new Date();
    expire.setDate(expire.getDate() + days);

    db[key] = { expire, maxDev, devices: [] };
    bot.sendMessage(msg.chat.id, `✅ **KEY MỚI:** \`${key}\`\n📱 Thiết bị: ${maxDev}\n⏳ Hạn: ${days} ngày`, {parse_mode: 'Markdown'});
});

// 2. API Check Key & Device Binding
app.get('/verify', (req, res) => {
    const { key, deviceId } = req.query;
    const data = db[key];

    if (!data) return res.json({ status: 'error', msg: 'Key không tồn tại' });
    if (new Date() > new Date(data.expire)) return res.json({ status: 'error', msg: 'Key đã hết hạn' });

    // Quản lý thiết bị
    if (!data.devices.includes(deviceId)) {
        if (data.devices.length >= data.maxDev) {
            return res.json({ status: 'error', msg: 'Key đã đạt giới hạn thiết bị' });
        }
        data.devices.push(deviceId); // Liên kết thiết bị mới
    }

    res.json({ status: 'success', expire: data.expire });
});

app.listen(3000, () => console.log("Server Running on Port 3000"));
