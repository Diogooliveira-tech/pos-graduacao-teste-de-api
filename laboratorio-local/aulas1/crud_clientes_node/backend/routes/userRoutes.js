const express = require("express");
const userController = require("../controller/userController");
const router = express.Router();
const { validateBody, validateId } = require('../middleware/validation');
router.param('id', validateId);

router.get("/", userController.getAllUsers);
router.post("/", validateBody(['nome', 'telefone', 'email', 'senha']), userController.createUser);
router.get("/:id", userController.getUserById);
router.delete("/:id", userController.deleteUser);
router.put("/:id", validateBody(['nome', 'telefone', 'email'], ['senha']), userController.updateUser);

module.exports = router;
