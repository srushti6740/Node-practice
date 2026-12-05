const mongoose = require('mongoose');
const { userServiceModel } = require('../../User/model');
const { aboutModel } = require('../model');

class CardRepository {
    async editUserInfo({ id, map_link, contact, whatsapp, otheremail, shop_address, website, socialmedia, opening_hours, tagline }) {


        console.log('Existing Card:', id);
        const updateData = {
            id, map_link, contact, whatsapp, otheremail, shop_address, website, socialmedia, opening_hours, tagline
        };


        Object.keys(updateData).forEach(element => {
            if (updateData[element] === undefined) {
                delete updateData[element];
            }
        });

        return await userServiceModel.findOneAndUpdate(
            {
                _id: new mongoose.Types.ObjectId(id)
            },
            {
                $set: updateData
            },
            {
                new: true,
                runValidators: true
            }
        );
    }

    async editAbout({ userServiceId,
            heading,
            business_type,
            description,
            services,
            why_choose_us,
            year_started}){
                return await aboutModel.findOneAndUpdate(

                )
    }
}

module.exports = new CardRepository();