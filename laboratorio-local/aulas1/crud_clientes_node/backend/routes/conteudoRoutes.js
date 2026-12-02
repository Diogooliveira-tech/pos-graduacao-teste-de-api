const express = require('express');
const router = express.Router();
const conteudoController = require('../controller/conteudoController');
const { validateBody, validateId } = require('../middleware/validation');
router.param('id', validateId);
const validateConteudo = validateBody(['titulo', 'descricao', 'tipoConteudo', 'conteudo']);

router.post('/', validateConteudo, conteudoController.createConteudo);
router.get('/', conteudoController.getAllConteudos);
router.get('/:id', conteudoController.getConteudoById);
router.delete('/:id', conteudoController.deleteConteudo);
router.put('/:id', validateConteudo, conteudoController.updateConteudo);

module.exports = router;
