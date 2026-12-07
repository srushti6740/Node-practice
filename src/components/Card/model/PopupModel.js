const mongoose = require('mongoose');
const { VISITOR_FORM } = require('../../../utils/constants');

const { Schema } = mongoose;

const PopupSchema = new Schema({
    userServiceId: {
          type: mongoose.Types.ObjectId,
        ref: 'userservice'
    },
    show: {
        type: Boolean,
    },
    popup_title: {
        type: String
    },
    emoji: {
        type: String
    },
    message: { 
        type: String
    },
    button_text: {
        type: String
    },
    button_link: {
        type: String
    },
    show_from_date: {
        type: String
    },
    show_until_date: {
        type: String
    },

}, { timestamps: true })

module.exports = mongoose.model("popup", PopupSchema)