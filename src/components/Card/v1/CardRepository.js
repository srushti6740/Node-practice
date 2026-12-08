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

    const result = await userServiceModel.aggregate([
        {
            $match: {
                _id: new mongoose.Types.ObjectId(id)
            }
        },
        {
            $lookup: {
                from: "categories",
                localField: "categoryId",
                foreignField: "_id",
                as: "categoryData"
            }
        },
        {
            $lookup: {
                from: "categories",
                localField: "subcategoryId",
                foreignField: "_id",
                as: "subcategoryData"
            }
        },
        {
            $lookup: {
                from: "plans",
                localField: "planId",
                foreignField: "_id",
                as: "planData"
            }
        },
        {
            $addFields: {
                categoryName: {
                    $ifNull: [
                        { $arrayElemAt: ["$categoryData.name", 0] },
                        null
                    ]
                },
                subcategoryName: {
                    $ifNull: [
                        { $arrayElemAt: ["$subcategoryData.name", 0] },
                        null
                    ]
                },
                planName: {
                    $ifNull: [
                        { $arrayElemAt: ["$planData.name", 0] },
                        null
                    ]
                }
            }
        },
        {
            $project: {
                categoryData: 0,
                subcategoryData: 0,
                planData: 0
            }
        }
    ]);

    console.log("FINAL CARD DATA:", JSON.stringify(result, null, 2));

    return result[0] || null;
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

    async editAbout({ id, what_you_do, owner_designation, one_line_about_you, heading, business_type, description, services, why_choose_us, year_started }) {
        const updateData = { id, what_you_do, owner_designation, one_line_about_you, heading, business_type, description, services, why_choose_us, year_started }
        // if (logo !== undefined && logo !== null && logo !== '') {
        //     updateData.logo = logo;
        // }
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
             const updateData = { section_title, image, price, name, link, category, short_description, show }

        Object.keys(updateData).forEach(key => {
            if (updateData[key] === undefined) {
                delete updateData[key];
            }
        })

        const userServiceId = new mongoose.Types.ObjectId(id);

        return await ProductModel.findOneAndUpdate(
            {
                userServiceId
            },
            {
                $set: updateData,
                $setOnInsert: { userServiceId }
            },
            {
                new: true,
                runValidators: true,
                upsert: true
            }
        )
    }

    async getMediaById({id, caption, media_link, title, is_document, is_video, is_gallery}) {
        const updateData = { caption, media_link, title, is_document, is_video, is_gallery }

        return await MediaModel.findOneAndUpdate({
            userServiceId: new mongoose.Types.ObjectId(id)
        },
        {
            $set: updateData,
            $setOnInsert: { userServiceId: new mongoose.Types.ObjectId(id) }
        },
        {
            new: true,
            runValidators: true,
            upsert: true
        })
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