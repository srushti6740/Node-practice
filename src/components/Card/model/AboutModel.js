const mongoose = require('mongoose');

const { Schema } = mongoose;

const AboutSchema = new Schema({
    userServiceId: {
        type: mongoose.Types.ObjectId,
        ref: "userservice"
    },
    categoryId: {
        type: mongoose.Types.ObjectId,
        ref: "category",
        required: true
    },
    heading: {
        type: String,
        trim: true,
        required: true,
    },
    business_type: {
        type: String
    },
    description: {
        type: String
    },
    services: [String],
    why_choose_us: {
        type: String
    },
    year_started: {
        type: String
    }

}, { timestamps: true })

module.exports = mongoose.model('about', AboutSchema);