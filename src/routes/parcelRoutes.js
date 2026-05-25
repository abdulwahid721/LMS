const express = require('express');
const { createParcel, getParcels, getParcelById, updateParcel, deleteParcel } = require('../controllers/parcelController');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

router.use(authenticateToken);

router.post('/', createParcel);
router.get('/', getParcels);
router.get('/:id', getParcelById);
router.put('/:id', updateParcel);
router.delete('/:id', deleteParcel);

module.exports = router;