// 代码块收缩
// 只为代码本体添加收缩控件，跳过行号栏(gutter)。

$(function () {
  var $code_expand = $('<i class="fas fa-angle-up code-expand" aria-hidden="true"></i>');

  $('.code-area').each(function () {
    if ($(this).closest('td.gutter, .gutter, .line-numbers-rows').length > 0) {
      return;
    }
    $(this).prepend($code_expand.clone());
  });

  $('.code-expand').on('click', function () {
    if ($(this).parent().hasClass('code-closed')) {
      $(this).siblings('pre').find('code').show();
      $(this).parent().removeClass('code-closed');
    } else {
      $(this).siblings('pre').find('code').hide();
      $(this).parent().addClass('code-closed');
    }
  });
});
