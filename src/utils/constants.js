const HTTP_STATUS = {
   SUCCESS: 200,
   UNAUTHORIZED: 401,
   FORBIDDEN: 403,
   NOT_FOUND: 404,
   UNPROCESSED: 422,
   SERVER_ERROR: 500
};

const PAGINATION = {
   SORT_BY: 'createdAt',
   SORT_ORDER: 'desc',
   PAGE_NUMBER: 1,
   SKIP: 0,
   TAKE: 10,
   RECORDS_PER_PAGE: 10
};

const BASE_PATH = __dirname + '/../../'; // path till the project directory

const ROUTE_PREFIX_V1 = '/api/v1';
const ROUTE_PREFIX_V2 = '/api/v2';
const ROUTE_URL = '';

const REGEXP = {
   PASSWORD_REGEXP: /^((?=.*\d)(?=.*[a-z])(?=.*[A-Z])(?=.*[^\da-zA-Z])(.{8,}))$/,
   ALPHA_NUMERIC_REGEXP: /^[A-Za-z0-9 ]*$/,
   ALPHABETS_REGEXP: /^[A-Za-z ]*$/,
   EMAIL_ADDRESS_REGEXP: /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/,
   DATE_FORMAT: /^\d{4}-\d{1,2}-\d{1,2}$/
};

const USER_ROLE = {
   ADMIN: 'admin',
   USER: 'user'
};

const TASK_STATUS = {
   PENDING: 'pending',
   READY_TO_START: 'ready to start',
   WORK_IN_PROGRESS: 'work in progress',
   REVIEW: 'review',
   APPROVED: 'approved'
};

const PRIORITE = {
   LOW: 'low',
   MEDIUM: 'medium',
   HIGH: 'high'
};

const VISITOR_FORM = {
   ENQUIRY_FORM: 'Enquiry form',
   CUSTOMER_REVIEWS_ON_CARD: 'Customer reviews on the card',
   APPOINTMENT_BOOKING: 'Appointment booking'
};

const PAYMENT_TYPE = {
   UPI: 'upi',
   BANK: 'bank'
};
const MEDIA_CONFIG = {
   gallery: {
      flag: 'is_gallery',
      isGallery: true,
      isVideo: false,
      isDocument: false
   },
   video: {
      flag: 'is_video',
      isGallery: false,
      isVideo: true,
      isDocument: false
   },
   document: {
      flag: 'is_document',
      isGallery: false,
      isVideo: false,
      isDocument: true
   }
};
const CARD_TYPE = {
   PRIMARY_INFO: 'primary_info',
   PRODUCT: 'product',
   MEDIA: 'media',
   GALLERY: 'gallery',
   VIDEO: 'videos',
   DOCUMENT: 'documents',
   PAYMENT: 'payment',
   ABOUT: 'about',
   REVIEWS: 'reviews',
   POPUP: 'popup'
};

const LANGUAGES = [
   { code: 'en', name: 'English' },
   { code: 'hi', name: 'हिंदी' },
   { code: 'mr', name: 'मराठी' },
   { code: 'gu', name: 'ગુજરાતી' },
   { code: 'bn', name: 'বাংলা' },
   { code: 'kn', name: 'ಕನ್ನಡ' },
   { code: 'ta', name: 'தமிழ்' },
   { code: 'te', name: 'తెలుగు' },
   { code: 'ml', name: 'മലയാളം' },
   { code: 'pa', name: 'ਪੰਜਾਬੀ' },
   { code: 'or', name: 'ଓଡ଼ିଆ' },
   { code: 'as', name: 'অসমীয়া' },
   { code: 'ur', name: 'اردو' }
];

const EDITOR_LANGUAGES = [
   { code: 'en', name: 'English' },
   { code: 'hi', name: 'हिंदी' },
   { code: 'mr', name: 'मराठी' },
   { code: 'gu', name: 'ગુજરાતી' },
   { code: 'bn', name: 'বাংলা' },
   { code: 'kn', name: 'ಕನ್ನಡ' },
   { code: 'ta', name: 'தமிழ்' },
   { code: 'te', name: 'తెలుగు' },
   { code: 'ml', name: 'മലയാളം' },
   { code: 'pa', name: 'ਪੰਜਾਬੀ' },
   { code: 'or', name: 'ଓଡ଼ିଆ' },
   { code: 'as', name: 'অসমীয়া' },
   { code: 'ur', name: 'اردو' }
];

const OTP_VALID_MINUTES = 10;
const MAX_OTP_ATTEMPTS = 5;
const RESET_TOKEN_EXPIRES = '15m';
const TOKEN_TYPE = { REFRESH: 'refresh', RESET: 'reset' };

const BASE_URL = 'http://localhost:8181';
const IMGPATH = 'uploads/categories';

module.exports = {
   HTTP_STATUS,
   PAGINATION,
   BASE_PATH,
   ROUTE_PREFIX_V1,
   ROUTE_PREFIX_V2,
   ROUTE_URL,
   REGEXP,
   USER_ROLE,
   TASK_STATUS,
   PRIORITE,
   VISITOR_FORM,
   PAYMENT_TYPE,
   MEDIA_CONFIG,
   CARD_TYPE,
   LANGUAGES,
   EDITOR_LANGUAGES,
   OTP_VALID_MINUTES,
   MAX_OTP_ATTEMPTS,
   RESET_TOKEN_EXPIRES,
   TOKEN_TYPE,
   BASE_URL,
   IMGPATH
};
