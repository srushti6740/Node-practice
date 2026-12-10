const mongoose = require("mongoose")

const { Schema } = mongoose;

const SettingSchema = new Schema({
    userServiceId: {
        type: mongoose.Types.ObjectId,
        ref: 'userservice'
    },
    card_live: {
        type: Boolean
    },
    card_name:{
        type: String
    },
    card_link:{
        type: String
    },
    card_button_language:{
        type: String,
        enum: Object.values(LANGUAGES)
    },
    team: [{
           type: String,
    }],
    card_effect: {
        type: String,
        enum: Object.values(LANGUAGES)
    },
    customer_help_bot:{
        type: String,
         enum: Object.values(LANGUAGES)
    },
    photos: {
        type: String,
         enum: Object.values(LANGUAGES)
    },
    editor_language:{
         type: String,
         enum: Object.values(EDITOR_LANGUAGES)
    }
},{timestamps: true})

module.exports = mongoose.model("setting", SettingSchema)