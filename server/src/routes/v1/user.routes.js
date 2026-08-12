'use strict';

const router = require('express').Router();
const ctrl = require('../../controllers/user.controller');
const validate = require('../../middleware/validate');
const { authenticate } = require('../../middleware/auth');
const { authorize } = require('../../middleware/authorize');
const upload = require('../../middleware/upload');
const schema = require('../../validations/misc.validation');
const { ROLES } = require('../../config/rbac');

router.use(authenticate);

// Self-service profile & addresses
router.patch('/me', validate(schema.updateProfile), ctrl.updateProfile);
router.post('/me/avatar', upload.single('avatar'), ctrl.updateAvatar);
router.get('/me/addresses', ctrl.listAddresses);
router.post('/me/addresses', validate(schema.addressBody), ctrl.addAddress);
router.patch('/me/addresses/:addressId', ctrl.updateAddress);
router.delete('/me/addresses/:addressId', ctrl.deleteAddress);

// Admin management
router.get('/', authorize(ROLES.ADMIN), ctrl.listUsers);
router.patch('/:id/role', authorize(ROLES.ADMIN), ctrl.updateUserRole);
router.patch('/:id/status', authorize(ROLES.ADMIN), ctrl.toggleUserStatus);

module.exports = router;
