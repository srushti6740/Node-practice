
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
        shop_name,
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
        products,
        section_title,
        image,
        price,
        name,
        link,
        category,
        short_description,
        show,
        caption,
        photo,
        media_link,
        title,
        document,
        is_document,
        is_video,
        is_gallery,
        popup_title,
        emoji,
        message,
        button_text,
        button_link,
        show_from_date,
        show_until_date,
        upi_payment_details,
        bank_payment_details,
        qrImages,
        gst_number,
        pan,
        payment_note
    }) {


        // Parse JSON fields
        const parseField = (value) => {

            if (value === undefined) {
                return undefined;
            }
            if (value === null || value === '') {
                return value;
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
        const parsedUpiPaymentDetails = upi_payment_details === undefined ? undefined : typeof upi_payment_details === 'string' ? JSON.parse(upi_payment_details) : upi_payment_details;

        const parsedBankPaymentDetails = bank_payment_details === undefined ? undefined : typeof bank_payment_details === 'string' ? JSON.parse(bank_payment_details) : bank_payment_details;
        const parsedContact = parseField(contact);
        const parsedWhatsapp = parseField(whatsapp);
        const parsedOtherEmail = parseField(otheremail);
        const parsedSocialmedia = parseField(socialmedia);
        const parsedOpeningHours = parseField(opening_hours);

        if (type == CARD_TYPE.PRIMARY_INFO) {

            const existingUser = await CardRepository.getUserInfoById(id);

            if (!existingUser) {
                throw new ServiceError('DATA_NOT_EXIST');
            }
            let updateLogo = existingUser.logo;

            // Only replace image, new image is uploaded
            if (logo && logo !== existingUser.logo) {
                updateLogo = logo;
            }

            const updateData = {
                id,
                logo: updateLogo,
                what_you_do,
                owner_designation,
                one_line_about_you,
                map_link,
                contact: parsedContact,
                whatsapp: parsedWhatsapp,
                otheremail: parsedOtherEmail,
                shop_name,
                shop_address,
                website,
                socialmedia: parsedSocialmedia,
                opening_hours: parsedOpeningHours,
                tagline
            };
            Object.keys(updateData).forEach(keys => {
                if (updateData[keys] === undefined) {
                    delete updateData[keys];
                }
            })
            const user_service = await CardRepository.editUserInfo(updateData);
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
            const session = await mongoose.startSession();

            let existingProduct = [];

            try {
                let newProducts = [];

                await session.withTransaction(async () => {

                    existingProduct = await CardRepository.getAllproduct(id, session);
                    console.log(existingProduct);
                    // Delete existing products
                    await CardRepository.deleteAllProductData(id, session);
                    const productImages = image || {};
                    // Prepare new products
                    const mapProduct = products.map((product, index) => {

                        const uploadedImage =
                            productImages[`product_images_${index}`];

                        return {
                            userServiceId: id,
                            section_title: product.section_title,
                            image: uploadedImage ? [uploadedImage] : [],
                            price: product.price,
                            name: product.name,
                            link: product.link,
                            category: product.category,
                            short_description: product.short_description,
                            show: product.show,
                            order: product.order
                        };
                    });

                    newProducts = await CardRepository.CreateProducts(
                        mapProduct,
                        session
                    );
                });


                const oldImages = existingProduct.flatMap(
                    product => product.image || []
                );

                await Promise.all(
                    oldImages.map(oldImage => deleteImage(oldImage))
                );

                return newProducts; 

            } finally {
                await session.endSession();
            }
        }

        else if (type == CARD_TYPE.MEDIA) {

            const existingMedia = await CardRepository.getMediaById(id);

            let mediaFilter = [];
            let oldFiles = [];

            // Identify selected media category
            if (videoFlag) {

                mediaFilter = { is_video: true };

                oldFiles = existingMedia
                    .filter(item => item.is_video === true)
                    .map(item => item.photo)
                    .filter(Boolean);

            } else if (galleryFlag) {

                mediaFilter = { is_gallery: true };

                oldFiles = existingMedia
                    .filter(item => item.is_gallery === true)
                    .map(item => item.photo)
                    .filter(Boolean);

            } else if (documentFlag) {

                mediaFilter = { is_document: true };

                oldFiles = existingMedia
                    .filter(item => item.is_document === true)
                    .map(item => item.document)
                    .filter(Boolean);

            } else {
                throw new CustomError(
                    ['USER.INVALID_INPUT'],
                    STATUS_CODES.BAD_REQUEST
                );
            }

            // Delete only selected media category
            await CardRepository.deleteMediaByType(id, mediaFilter);

            // Prepare new record
            const mediaData = {
                userServiceId: id,
                photo: photo || null,
                document: document || null,
                caption,
                media_link,
                title,
                is_video: videoFlag,
                is_gallery: galleryFlag,
                is_document: documentFlag
            };

            // Insert new record
            const media = await CardRepository.createMedia(mediaData);

            // Delete old images after successful insertion
            const newFiles = [photo, document].filter(Boolean);

            await Promise.all(
                [...new Set(oldFiles)]
                    .filter(file => !newFiles.includes(file))
                    .map(file => deleteImage(file))
            );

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
        else if (type == CARD_TYPE.PAYMENT) {

            const existingPayment = await CardRepository.getPaymentById(id);
            const existingUpiData = existingPayment?.upi_payment_details || [];

            const imagesToDelete = [];

            const upiData = parsedUpiPaymentDetails.map((data, index) => {

                const newImage = qrImages?.[`qr_image_${index}`];
                const oldImage = existingUpiData[index]?.qr_image;

                if (data?.qr_image == null && !newImage && oldImage) {
                    imagesToDelete.push(oldImage);
                }

                return {
                    upi_id: data?.upi_id,
                    qr_image: newImage || data?.qr_image || null,
                    payment_link: data?.payment_link,
                    order: data?.order,
                };
            });

            const payment = await CardRepository.editPayment({
                id,
                upi_payment_details: upiData,
                bank_payment_details: parsedBankPaymentDetails,
                gst_number,
                pan,
                payment_note
            });

            await Promise.all(
                imagesToDelete.map(image => deleteImage(image))
            );

            return payment;
        }


        throw new ServiceError('DATA_NOT_EXIST');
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


        if (!result) {
            throw new ServiceError('DATA_NOT_EXIST');
        }

        return result;
    }
}

module.exports = new CardService();


// if (type == CARD_TYPE.PRODUCT) {

//     const session = await mongoose.startSession();

//     let existingProduct = [];

//     try {
//         let newProducts = [];

//         await session.withTransaction(async () => {

//             // Get existing products
//             existingProduct = await CardRepository.getAllproduct(id, session);

//             // Delete existing products
//             await CardRepository.deleteAllProductData(id, session);

//             // Prepare new products
//             const mapProduct = products.map(product => ({
//                 userServiceId: id,
//                 section_title: product.section_title,
//                 image: product.image,
//                 price: product.price,
//                 name: product.name,
//                 link: product.link,
//                 category: product.category,
//                 short_description: product.short_description,
//                 show: product.show
//             }));

//             // Insert new products
//             newProducts = await CardRepository.CreateProducts(
//                 mapProduct,
//                 session
//             );
//         });

//         // Delete old images only after successful transaction
//         for (const product of existingProduct) {
//             if (product.image) {
//                 await deleteImage(product.image);
//             }
//         }

//         return newProducts;

//     } finally {
//         await session.endSession();
//     }
// }