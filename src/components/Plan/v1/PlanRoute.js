const { Router } = require('express');
const validator = require('./PlanValidator');
const authorizationMiddleware = require('../../../middlewares/middleware');
const Controller = require('./PlanController');

const router = Router();

router.post('/create-plan', [authorizationMiddleware.isAdminAuthorized], validator.createPlan, Controller.createPlan);

router.get('/list', (req, res) => Controller.getPlanList(req, res));

router.get('/details', [authorizationMiddleware.isAdminAuthorized], validator.planDetail, (req, res) =>
   Controller.getPlanDetails(req, res)
);

router.put('/updatePlan', [authorizationMiddleware.isAdminAuthorized], validator.updatePlan, Controller.updatePlan);

module.exports = router;
