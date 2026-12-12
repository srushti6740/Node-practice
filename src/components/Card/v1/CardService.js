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
      gallery,
      galleryImages,

      documents,
      documentImages,

      image,
      videos,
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
            throw new CustomError(['USER.INVALID_INPUT'], STATUS_CODES.BAD_REQUEST);
         }
      };
      const parsedUpiPaymentDetails =
         upi_payment_details === undefined
            ? undefined
            : typeof upi_payment_details === 'string'
              ? JSON.parse(upi_payment_details)
              : upi_payment_details;

      const parsedBankPaymentDetails =
         bank_payment_details === undefined
            ? undefined
            : typeof bank_payment_details === 'string'
              ? JSON.parse(bank_payment_details)
              : bank_payment_details;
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
         Object.keys(updateData).forEach((keys) => {
            if (updateData[keys] === undefined) {
               delete updateData[keys];
            }
         });
         const user_service = await CardRepository.editUserInfo(updateData);
         if (user_service && logo && logo !== existingUser.logo && existingUser.logo) {
            await deleteImage(existingUser.logo);
         }

         return user_service;
      } else if (type == CARD_TYPE.ABOUT) {
         const about = await CardRepository.editAbout({
            id,
            heading,
            business_type,
            description,
            services,
            why_choose_us,
            year_started
         });
         return about;
      } else if (type == CARD_TYPE.REVIEWS) {
         const review = await CardRepository.editReview({
            id,
            star_rating,
            Number_of_reviews,
            google_review_link,
            google_place_id
         });
         return review;
      } else if (type == CARD_TYPE.PRODUCT) {
         const session = await mongoose.startSession();

         let existingProduct = [];

         try {
            let newProducts = [];

            await session.withTransaction(async () => {
               existingProduct = await CardRepository.getAllproduct(id, session);

               const productImages = image || {};

               const mapProduct = products.map((product, index) => {
                  const uploadedImage = productImages[`product_images_${index}`];
                  return {
                     userServiceId: id,
                     section_title: product.section_title,
                     image: uploadedImage ? [uploadedImage] : product.image || [],
                     price: product.price,
                     name: product.name,
                     link: product.link,
                     category: product.category,
                     short_description: product.short_description,
                     show: product.show,
                     order: product.order
                  };
               });

               await CardRepository.deleteAllProductData(id, session);

               newProducts = await CardRepository.CreateProducts(mapProduct, session);
            });

            // Get all images used in new products
            const newImages = new Set(newProducts.flatMap((product) => product.image || []));

            // Get old images which are no longer used
            const oldImages = existingProduct
               .flatMap((product) => product.image || [])
               .filter((oldImage) => !newImages.has(oldImage));

            await Promise.all(oldImages.map((oldImage) => deleteImage(oldImage)));

            return newProducts;
         } finally {
            await session.endSession();
         }
      } else if (type === CARD_TYPE.GALLERY) {
         const session = await mongoose.startSession();

         let existingGallery = [];

         try {
            let newGallery = [];

            await session.withTransaction(async () => {
               // Get existing gallery before deleting
               existingGallery = await CardRepository.getGalleryById(id, session);

               const mapGallery = gallery.map((item, index) => {
                  const uploadedImage = galleryImages?.[`photo_${index}`];

                  return {
                     userServiceId: id,
                     caption: item.caption,

                     photo: uploadedImage || item.photo || '',

                     media_link: item.media_link,
                     show: item.show,
                     order: item.order,
                     is_gallery: true
                  };
               });

               await CardRepository.deleteAllGalleryData(id, session);

               newGallery = await CardRepository.CreateGallery(mapGallery, session);
            });

            const newImages = new Set(
               newGallery.flatMap((item) => (Array.isArray(item.photo) ? item.photo : item.photo ? [item.photo] : []))
            );

            const oldImages = existingGallery
               .flatMap((item) => (Array.isArray(item.photo) ? item.photo : item.photo ? [item.photo] : []))
               .filter((oldImage) => !newImages.has(oldImage));

            await Promise.all(oldImages.map((oldImage) => deleteImage(oldImage)));

            return newGallery;
         } finally {
            await session.endSession();
         }
      } else if (type === CARD_TYPE.DOCUMENT) {
         const session = await mongoose.startSession();

         let existingDocuments = [];

         try {
            let newDocument = [];

            await session.withTransaction(async () => {
               existingDocuments = await CardRepository.getDocumentById(id, session);
               console.log('🚀 ~ CardService ~ editcardinfo ~ existingDocuments:', existingDocuments);

               await CardRepository.deleteAllDocumentData(id, session);
               const mapDocument = documents.map((documents, index) => {
                  const uploadedImage = documentImages[`file_${index}`];
                  return {
                     userServiceId: id,
                     title: documents.title,
                     document: uploadedImage,
                     show: documents.show,
                     order: documents.order,
                     is_document: true
                  };
               });

               newDocument = await CardRepository.CreateDocument(mapDocument, session);
            });

            const oldImages = existingDocuments.flatMap((documents) => documents.document || []);

            await Promise.all(oldImages.map((oldImage) => deleteImage(oldImage)));

            return newDocument;
         } finally {
            await session.endSession();
         }
      } else if (type === CARD_TYPE.VIDEO) {
         const session = await mongoose.startSession();

         let existingVideos = [];

         try {
            let newVideo = [];

            await session.withTransaction(async () => {
               existingVideos = await CardRepository.getVideoById(id, session);
               console.log('🚀 ~ CardService ~ editcardinfo ~ existingVideos:', existingVideos);

               await CardRepository.deleteAllVideoData(id, session);
               const mapVideo = videos.map((videos) => {
                  return {
                     userServiceId: id,
                     title: videos.title,
                     show: videos.show,
                     url: videos.order,
                     is_video: true
                  };
               });

               newVideo = await CardRepository.CreateVideo(mapVideo, session);
            });

            return newVideo;
         } finally {
            await session.endSession();
         }
      } else if (type == CARD_TYPE.POPUP) {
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
         });
         return popup;
      } else if (type == CARD_TYPE.PAYMENT) {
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
               order: data?.order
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

         await Promise.all(imagesToDelete.map((image) => deleteImage(image)));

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
      } else if (type === CARD_TYPE.GALLERY) {
         result = await CardRepository.getGalleryById(id);
      } else if (type === CARD_TYPE.REVIEWS) {
         result = await CardRepository.getReviewsById(id);
      } else if (type === CARD_TYPE.PRODUCT) {
         result = await CardRepository.getProductById(id);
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
