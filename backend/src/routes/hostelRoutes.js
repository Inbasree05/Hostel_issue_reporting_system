const express = require('express');
const hostelController = require('../controllers/hostelController');
const { authMiddleware, roleMiddleware } = require('../middleware/auth');

const router = express.Router();

// All hostel routes require authentication
router.use(authMiddleware);

/**
 * @swagger
 * /hostels:
 *   post:
 *     summary: Create a new hostel (Admin)
 *     tags: [Hostels]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               address:
 *                 type: string
 *               city:
 *                 type: string
 *               state:
 *                 type: string
 *               pincode:
 *                 type: string
 *               totalRooms:
 *                 type: integer
 *               contactNumber:
 *                 type: string
 *               email:
 *                 type: string
 *               amenities:
 *                 type: array
 *     responses:
 *       201:
 *         description: Hostel created
 */
router.post('/', roleMiddleware(['admin']), hostelController.createHostel);

/**
 * @swagger
 * /hostels:
 *   get:
 *     summary: Get all hostels
 *     tags: [Hostels]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of hostels
 */
router.get('/', hostelController.getAllHostels);

/**
 * @swagger
 * /hostels/{id}:
 *   get:
 *     summary: Get hostel by ID
 *     tags: [Hostels]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Hostel found
 */
router.get('/:id', hostelController.getHostel);

/**
 * @swagger
 * /hostels/{id}:
 *   put:
 *     summary: Update hostel (Admin)
 *     tags: [Hostels]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *     responses:
 *       200:
 *         description: Hostel updated
 */
router.put('/:id', roleMiddleware(['admin']), hostelController.updateHostel);

/**
 * @swagger
 * /hostels/assign-caretaker:
 *   post:
 *     summary: Assign caretaker to hostel (Admin)
 *     tags: [Hostels]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               hostelId:
 *                 type: string
 *               caretakerId:
 *                 type: string
 *     responses:
 *       200:
 *         description: Caretaker assigned
 */
router.post('/assign-caretaker', roleMiddleware(['admin']), hostelController.assignCaretaker);

/**
 * @swagger
 * /hostels/{id}:
 *   delete:
 *     summary: Delete hostel (Admin)
 *     tags: [Hostels]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Hostel deleted
 */
router.delete('/:id', roleMiddleware(['admin']), hostelController.deleteHostel);

module.exports = router;
