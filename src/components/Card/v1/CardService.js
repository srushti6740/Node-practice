
const ServiceError = require('../../../utils/serviceError');
const CustomError = require('../../../utils/customError');
const STATUS_CODES = require('http-status-codes');

const UserRepository = require('../../User/v1/UserRepository');
const CardRepository = require('./CardRepository');
const { CARD_TYPE } = require('../../../utils/constants');
const { deleteImage } = require('../../../utils/fileUpload');
const mongoose = require('mongoose');

class CardService {

    async editcardinfo({
        type,
        id,
        what_you_do,
        owner_designation,
        one_line_about_you,
        map_link,
        contact,
        whatsapp,
        otheremail,
        shop_address,
        website,
        socialmedia,
        opening_hours,
        tagline,
        logo,
        heading,
        business_type,
        description,
        services,
        why_choose_us,
        year_started,
        star_rating,
        Number_of_reviews,
        google_review_link,
        google_place_id,
        section_title,
        image,
        price,
        name,
        link,
        category,
        short_description,
        show,
        caption,
        media_link,
        title,
        is_document,
        is_video,
        is_gallery,
        popup_title,
        emoji,
        message,
        button_text,
        button_link,
        show_from_date,
        show_until_date
    }) {


        // Parse JSON fields
        const parseField = (value, defaultValue) => {

            if (value === undefined || value === null || value === '') {
                return defaultValue;
            }


            if (typeof value === 'object') {
                return value;
            }

            try {
                return JSON.parse(value);
            } catch (error) {
                throw new CustomError(
                    ['USER.INVALID_INPUT'],
                    STATUS_CODES.BAD_REQUEST
                );
            }
        };

        const parsedContact = parseField(contact, []);
        const parsedWhatsapp = parseField(whatsapp, []);
        const parsedOtherEmail = parseField(otheremail, []);
        const parsedSocialmedia = parseField(socialmedia, []);

        const parsedOpeningHours = parseField(opening_hours, {
            show: true,
            days: []
        });

        if (type == CARD_TYPE.PRIMARY_INFO) {

            const existingUser = await CardRepository.getUserInfoById(id,);

            if (!existingUser) {
                throw new ServiceError('DATA_NOT_EXIST');
            }
            let updateLogo = existingUser.logo;

            // Only replace image, new image is uploaded
            if (logo && logo !== existingUser.logo) {
                updateLogo = logo;
            }

            const user_service = await CardRepository.editUserInfo({
                id,
                logo: updateLogo,
                what_you_do,
                owner_designation,
                one_line_about_you,
                map_link,
                contact: parsedContact,
                whatsapp: parsedWhatsapp,
                otheremail: parsedOtherEmail,
                shop_address,
                website,
                socialmedia: parsedSocialmedia,
                opening_hours: parsedOpeningHours,
                tagline
            });

            if (
                user_service &&
                logo &&
                logo !== existingUser.logo &&
                existingUser.logo
            ) {
                await deleteImage(existingUser.logo);
            }

            return user_service;
        }
        else if (type == CARD_TYPE.ABOUT) {
            const about = await CardRepository.editAbout({
                id,
                heading,
                business_type,
                description,
                services,
                why_choose_us,
                year_started
            })
            return about;
        }
        else if (type == CARD_TYPE.REVIEWS) {
            const review = await CardRepository.editReview({
                id,
                star_rating,
                Number_of_reviews,
                google_review_link,
                google_place_id
            })
            return review;
        }
        else if (type == CARD_TYPE.PRODUCT) {
             const existingProduct = await CardRepository.getProductInfoById(id);
             console.log(existingProduct);

            if (!existingProduct) {
                throw new ServiceError('DATA_NOT_EXIST');
            }
            let updateImage = existingProduct.image;

            // Only replace image, new image is uploaded
            if (image && image !== existingProduct.image) {
                updateImage = image;
            }
            const product = await CardRepository.editProduct({
                 id,
                section_title,
                image: updateImage,
                price,
                name,
                link,
                category,
                short_description,
                show
            });
            if(product && image && image !== existingProduct.image && existingProduct.image){
                await deleteImage(existingProduct.image);
            }
            return product;
        }
        else if (type == CARD_TYPE.MEDIA) {
            const media = await CardRepository.editMedia({
                 id,
                caption,
                media_link,
                title,
                is_document,
                is_video,
                is_gallery,
            })
            return media;
        }
        else if (type == CARD_TYPE.POPUP) {
            const popup = await CardRepository.editPopup({
                 id,
                popup_title,
                emoji,
                message,
                button_text,
                button_link,
                show_from_date,
                show_until_date,
                show
            })
            return popup;
        }

        if (!user_service) {
            throw new ServiceError('DATA_NOT_EXIST');
        } 
    }

    async findByIdType(id, type) {

    if (!id || !type || !mongoose.Types.ObjectId.isValid(id)) {
        throw new ServiceError('DATA_NOT_EXIST');
    }

    let result;

    if (type === CARD_TYPE.PRIMARY_INFO) {
        result = await CardRepository.getUserInfoById(id);

    } else if (type === CARD_TYPE.ABOUT) {
        result = await CardRepository.getAboutById(id);

    } else if (type === CARD_TYPE.MEDIA) {
        result = await CardRepository.getMediaById(id);

    } else if (type === CARD_TYPE.POPUP) {
        result = await CardRepository.getPopupById(id);

    } else if (type === CARD_TYPE.PAYMENT) {
        result = await CardRepository.getPaymentById(id);

    } else if (type === CARD_TYPE.PRODUCT) {
        result = await CardRepository.getProductById(id);

    } else if (type === CARD_TYPE.REVIEWS) {
        result = await CardRepository.getReviewsById(id);

    } else {
        throw new ServiceError('DATA_NOT_EXIST');
    }

    // Aggregate returns an array
    if (type === CARD_TYPE.PRIMARY_INFO) {
        result = result[0] || null;
    }

    if (!result) {
        throw new ServiceError('DATA_NOT_EXIST');
    }

    return result;
}
}

module.exports = new CardService();
