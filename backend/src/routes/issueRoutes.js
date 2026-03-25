const express = require('express');
const issueController = require('../controllers/issueController');
const { authMiddleware, roleMiddleware } = require('../middleware/auth');
const { upload } = require('../config/cloudinary');

const router = express.Router();

// All issue routes require authentication
router.use(authMiddleware);

/**
 * @swagger
 * /issues:
 *   post:
 *     summary: Create a new issue (Student)
 *     tags: [Issues]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *               description:
 *                 type: string
 *               category:
 *                 type: string
 *                 enum: [maintenance, cleanliness, safety, utilities, other]
 *               priority:
 *                 type: string
 *                 enum: [low, medium, high]
 *               hostelId:
 *                 type: string
 *               images:
 *                 type: array
 *                 items:
 *                   type: string
 *     responses:
 *       201:
 *         description: Issue created successfully
 *       400:
 *         description: Bad request
 */
// Student routes
router.post('/', 
  authMiddleware, 
  roleMiddleware(['student']), 
  (req, res, next) => {
    upload.array('images', 5)(req, res, (err) => {
      if (err) {
        console.error('Upload Error:', err);
        return res.status(400).json({ 
          message: 'Error uploading images. Please try again with smaller or fewer images.',
          error: err.message 
        });
      }
      next();
    });
  },
  issueController.createIssue
);

/**
 * @swagger
 * /issues:
 *   get:
 *     summary: Get all issues (Admin, Caretaker)
 *     tags: [Issues]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: status
 *         in: query
 *         schema:
 *           type: string
 *       - name: priority
 *         in: query
 *         schema:
 *           type: string
 *       - name: hostelId
 *         in: query
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: List of issues
 *       401:
 *         description: Unauthorized
 */
router.get('/', issueController.getAllIssues);

/**
 * @swagger
 * /issues/my-issues:
 *   get:
 *     summary: Get student's own issues
 *     tags: [Issues]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of student issues
 */
router.get('/my-issues', authMiddleware, issueController.getMyIssues);

// Verify issue (Caretaker, Admin)
router.put('/:id/verify', roleMiddleware(['caretaker', 'admin']), issueController.verifyIssue);

// Assign issue to department (Caretaker, Admin)
router.put('/:id/assign', roleMiddleware(['caretaker', 'admin']), issueController.assignIssue);
/**
 * @swagger
 * /issues/{id}:
 *   get:
 *     summary: Get issue by ID
 *     tags: [Issues]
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
 *         description: Issue found
 *       404:
 *         description: Issue not found
 */
router.get('/:id', issueController.getIssue);

/**
 * @swagger
 * /issues/{id}:
 *   put:
 *     summary: Update issue (Caretaker, Admin)
 *     tags: [Issues]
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
 *             properties:
 *               status:
 *                 type: string
 *               priority:
 *                 type: string
 *               assignedTo:
 *                 type: string
 *     responses:
 *       200:
 *         description: Issue updated
 *       404:
 *         description: Issue not found
 */
router.put('/:id', roleMiddleware(['caretaker', 'admin']), issueController.updateIssue);

/**
 * @swagger
 * /issues/{id}/comment:
 *   post:
 *     summary: Add comment to issue
 *     tags: [Issues]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               text:
 *                 type: string
 *     responses:
 *       200:
 *         description: Comment added
 */
router.post('/:id/comment', authMiddleware, issueController.addComment);

// Get issue history/timeline
router.get('/:id/history', authMiddleware, issueController.getIssueHistory);

// Update issue status (Caretaker, Admin)
router.put('/:id/status', roleMiddleware(['admin', 'caretaker']), issueController.updateIssueStatus);
router.put('/:id/schedule', roleMiddleware(['admin', 'caretaker']), issueController.scheduleIssue);

/**
 * @swagger
 * /issues/{id}:
 *   delete:
 *     summary: Delete issue (Admin)
 *     tags: [Issues]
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
 *         description: Issue deleted
 *       404:
 *         description: Issue not found
 */
router.delete('/:id', roleMiddleware(['admin']), issueController.deleteIssue);

module.exports = router;
