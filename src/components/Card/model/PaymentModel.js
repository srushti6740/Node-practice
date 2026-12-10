const mongoose = require('mongoose');
const { PAYMENT_TYPE } = require('../../../utils/constants');

const { Schema } = mongoose;

const PaymentSchema = new Schema({
    userServiceId: {
        type: mongoose.Types.ObjectId,
        ref: 'userservice'
    },
    upi_payment_details: [{
        upi_id: {
            type: String
        },
        qr_image: {
            type: String
        },
        payment_link: {
            type: String
        },
        order: {
            type: Number
        }
    }],
    bank_payment_details: [{
        bank_name: {
            type: String
        },
        acc_holder: {
            type: String
        },
        acc_number: {
            type: Number
        },
        ifsc: {
            type: String
        }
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