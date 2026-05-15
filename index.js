require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const User = require('./User'); 

const app = express();
app.use(express.json());

const PORT = 5000;
const JWT_SECRET = "YOUR_JWT_SECRET_KEY"

app.post('/auth/send-otp', async (req, res) => {
    try {
        const { email } = req.body
        const otp = Math.floor(100000 + Math.random() * 900000).toString()
        const otpExpires = new Date(Date.now() + 5 * 60 * 1000)

        let user = await User.findOne({ email })
        if (!user) {
            user = new User({ email })
        }
        user.otp = otp
        user.otpExpires = otpExpires
        await user.save()

        console.log(`[EMAIL SIMULATOR] To: ${email} | Code: ${otp}`)
        res.json({ message: "OTP отправлен на почту (проверь консоль)" })
    } catch (e) {
        res.status(500).json({ message: "Ошибка сервера" })
    }
})

app.post('/auth/verify-otp', async (req, res) => {
    try {
        const { email, otp } = req.body
        const user = await User.findOne({ email })
        if (!user) return res.status(404).json({ message: "Пользователь не найден" })

        if (user.otpExpires < Date.now()) {
            return res.status(400).json({ message: "Срок действия OTP истек" })
        }

        if (user.otp !== otp) {
            return res.status(400).json({ message: "Неверный код" })
        }

        user.isActivated = true
        user.otp = undefined
        user.otpExpires = undefined
        await user.save()

        const token = jwt.sign(
            { id: user._id, email: user.email, role: user.role },
            JWT_SECRET,
            { expiresIn: '24h' }
        )

        res.json({
            message: "Успешная активация",
            token,
            user: { email: user.email, isActivated: user.isActivated }
        })

    } catch (e) {
        res.status(500).json({ message: "Ошибка при проверке" })
    }
})

mongoose.connect("mongodb://127.0.0.1:27017/otp_project")
    .then(() => app.listen(PORT, () => console.log(`Server run on port ${PORT}`)))
    .catch(err => console.log(err));