const mongoose = require('mongoose');
const { userServiceModel } = require('../../User/model');
const { aboutModel, reviewModel } = require('../model');
const ReviewsModel = require('../model/ReviewsModel');
const { CARD_TYPE } = require('../../../utils/constants');
const AboutModel = require('../model/AboutModel');
const MediaModel = require('../model/MediaModel');
const PopupModel = require('../model/PopupModel');
const PaymentModel = require('../model/PaymentModel');
const ProductModel = require('../model/ProductModel');

class CardRepository {

   async getUserInfoById(id) {

    console.log("Searching UserService ID:", id);

    const result = await userServiceModel.aggregate([
        {
            $match: {
                _id: new mongoose.Types.ObjectId(id)
            }
        },
        {
            $lookup: {
                from: 'categories',
                localField: 'categoryId',
                foreignField: '_id',
                pipeline: [
                    {
                        $project: {
                            _id: 1,
                            name: 1
                        }
                    }
                ],
                as: 'category'
            }
        },
        {
            $lookup: {
                from: 'categories',
                localField: 'subcategoryId',
                foreignField: '_id',
                pipeline: [
                    {
                        $project: {
                            _id: 1,
                            name: 1
                        }
                    }
                ],
                as: 'subcategories'
            }
        },
        {
            $lookup: {
                from: 'plans',
                localField: 'planId',
                foreignField: '_id',
                pipeline: [
                    {
                        $project: {
                            _id: 1,
                            name: 1
                        }
                    }
                ],
                as: 'plans'
            }
        }
    ]);

    console.log("UserService result:", result);
    console.log("Collection name:", userServiceModel.collection.name);

    return result;
}

    async editUserInfo({ id, what_you_do, owner_designation, one_line_about_you, logo, map_link, contact, whatsapp, otheremail, shop_address, website, socialmedia, opening_hours, tagline }) {
        const updateData = {
            id, what_you_do, owner_designation, one_line_about_you, logo, owner_designation, one_line_about_you, map_link, contact, whatsapp, otheremail, shop_address, website, socialmedia, opening_hours, tagline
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

    async editAbout({ id, what_you_do, owner_designation, one_line_about_you, logo, heading, business_type, description, services, why_choose_us, year_started }) {
        const updateData = { id, what_you_do, owner_designation, one_line_about_you, heading, business_type, description, services, why_choose_us, year_started }
        if (logo !== undefined && logo !== null && logo !== '') {
            updateData.logo = logo;
        }
        Object.keys(updateData).forEach(element => {
            if (updateData[element] === undefined) {
                delete updateData[element];
            }
        });
        return await aboutModel.findOneAndUpdate(
            {
                userServiceId: new mongoose.Types.ObjectId(id)
            },
            {
                $set: updateData
            },
            {
                new: true,
                runValidators: true,
                upsert: true
            }
        )
    }

    async editReview({ id, star_rating, Number_of_reviews, google_review_link, google_place_id }) {
        const updateData = { id, star_rating, Number_of_reviews, google_review_link, google_place_id }

        Object.keys(updateData).forEach(key => {
            if (updateData[key] === undefined) {
                delete updateData[key];
            }
        });
        return await ReviewsModel.findOneAndUpdate(
            {
                userServiceId: new mongoose.Types.ObjectId(id)
            },
            {
                $set: updateData

            }, {
            new: true,
            runValidators: true,
            upsert: true
        }
        )
    }

    async editPopup({ id, popup_title, emoji, message, button_text, button_link, show_from_date, show_until_date, show }) {
        const updateData = { id, popup_title, emoji, message, button_text, button_link, show_from_date, show_until_date, show };

        Object.keys(updateData).forEach(key => {
            if (updateData[key] === undefined) {
                delete updateData[key];
            }
        })

        return await PopupModel.findOneAndUpdate(
            {
                userServiceId: new mongoose.Types.ObjectId(id)
            },
            {
                $set: updateData
            },
            {
                new: true,
                runValidators: true,
                upsert: true
            }
        )
    }

    async getProductInfoById(id) {
        return await ProductModel.findOne({
            userServiceId: new mongoose.Types.ObjectId(id)
        })
    }

    async editProduct({ id, section_title, image, price, name, link, category, short_description, show }) {
        const updateData = { id, section_title, image, price, name, link, category, short_description, show }

        Object.keys(updateData).forEach(key => {
            if (updateData[key] === undefined) {
                delete updateData[key];
            }
        })

        return await ProductModel.findOneAndUpdate(
            {
                userServiceId: new mongoose.Types.ObjectId(id)
            },
            {
                $set: updateData
            },
            {
                new: true,
                runValidators: true,
                upsert: true
            }
        )
    }

    async getUserInfoById(id) {
        return await userServiceModel.findById(id);
    }

    async getAboutById(id) {
        return await AboutModel.findOne({
            userServiceId: new mongoose.Types.ObjectId(id)
        });
    }

    async getMediaById(id) {
        return await MediaModel.findOne({
            userServiceId: new mongoose.Types.ObjectId(id)
        });
    }

    async getPopupById(id) {
        return await PopupModel.findOne({
            userServiceId: new mongoose.Types.ObjectId(id)
        });
    }

    async getPaymentById(id) {
        return await PaymentModel.findOne({
            userServiceId: new mongoose.Types.ObjectId(id)
        });
    }

    async getReviewsById(id) {
        return await ReviewsModel.findOne({
            userServiceId: new mongoose.Types.ObjectId(id)
        });
    }

    async getProductById(id) {
        return await ProductModel.findOne({
            userServiceId: new mongoose.Types.ObjectId(id)
        });
    }

}

module.exports = new CardRepository();