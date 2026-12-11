const { Router } = require('express');
const authorizationMiddleware = require('../../../middlewares/middleware');
const router = Router();
const controller = require('./CardController');


router.post('/editcardinfo', [authorizationMiddleware.isUserAuthorized],  (req, res) => controller.editcardinfo(req, res));

router.get('/cardDetails', [authorizationMiddleware.isUserAuthorized], (req, res) => controller.cardDetails(req, res));




module.exports = router;
