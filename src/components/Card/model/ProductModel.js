const mongoose = require('mongoose');

const { Schema } = mongoose;

const ProductSchema = new Schema({
    userServiceId: {
           type: mongoose.Types.ObjectId,
        ref: 'userservice'
    },
    section_title: {
        type: String
    },

    image: [{
        type: String
    }],
    price: {
        type: String
    },
    name: {
        type: String
    },
    link: {
        type: String
    },
    category: {
        type: String
    },
    short_description: {
        type: String
    },
    show: {
        type: Boolean
    }


}, { timestamps: true })

module.exports = mongoose.model('product', ProductSchema); 