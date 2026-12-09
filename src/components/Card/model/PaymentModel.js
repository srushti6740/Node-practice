const mongoose = require('mongoose');
const { PAYMENT_TYPE } = require('../../../utils/constants');

const { Schema } = mongoose;

const PaymentSchema = new Schema({
    userServiceId: {
       type: mongoose.Types.ObjectId,
        ref: 'userservice'
    },
    payment_type: {
        type: String,
        enum: Object.values(PAYMENT_TYPE)
    },
    upi_id: [{
        type: String
    }],
    qr_image: [{
        type: String
    }],
    payment_link: [{
        type: String
    }],
    bank_name: [{
        type: String
    }],
    acc_holder: [{
        type: String
    }],
    acc_number: [{
        type: String
    }],
    ifsc: [{
        type: String
    }],
    gst_number: {
        type: String
    },
    pan: {
        type: String
    },
    payment_note: {
        type: String
    }


}, { timestamps: true })

module.exports = mongoose.model("payment", PaymentSchema)