'use strict';

const router = require('express').Router();
const ctrl = require('../../controllers/review.controller');
const validate = require('../../middleware/validate');
const { authenticate } = require('../../middleware/auth');
const schema = require('../../validations/misc.validation');

router.use(authenticate);

router.post('/', validate(schema.createReview), ctrl.createReview);
router.delete('/:id', ctrl.deleteReview);

module.exports = router;
