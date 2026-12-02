/* global $ */
$(function () {
  $('#menu').load('/pages/menu.html', function (response, status) {
    if (status === 'error') $(this).text('Não foi possível carregar o menu. Recarregue a página.');
  });
});
