
const ServiceError = require('../../../utils/serviceError');
const CustomError = require('../../../utils/customError');
const STATUS_CODES = require('http-status-codes');

const UserRepository = require('../../User/v1/UserRepository');
const CardRepository = require('./CardRepository');

class CardService {

    async editcardinfo({
        type,
        id,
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

        if (type == ) {
            const user_service = await CardRepository.editUserInfo({
                id,
                logo,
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
        }
       
            const about = await CardRepository.editAbout({
                heading,
                business_type,
                description,
                services,
                why_choose_us,
                year_started
            })
        

        const review = await CardRepository.editReview({
            star_rating,
            Number_of_reviews,
            google_review_link,
            google_place_id
        })

        const product = await CardRepository.editProduct({
            section_title,
            price,
            name,
            link,
            category,
            short_description,
            show
        })

        const media = await CardRepository.editMedia({
            caption,
            media_link,
            title,
            is_document,
            is_video,
            is_gallery,
        })

        const popup = await CardRepository.editPopup({
            popup_title,
            emoji,
            message,
            button_text,
            button_link,
            show_from_date,
            show_until_date
        })

        console.log('Updated Card:', user_service);
        if (!user_service) {
            throw new ServiceError('DATA_NOT_EXIST');
        }

        return {
            user_service, about, review, product, media, popup
        };
    }
}

module.exports = new CardService();
