// 代码块语言识别
// 只为代码本体添加语言标签，跳过行号栏(gutter)。

$(function () {
  var $highlight_lang = $('<div class="code_lang" title="代码语言"></div>');

  $('pre').not('.gutter pre, td.gutter pre, .line-numbers-rows pre').each(function () {
    if ($(this).closest('figure.highlight').find('.code_lang').length > 0) {
      return true;
    }

    $(this).before($highlight_lang.clone());

    var code_language = $(this).attr('class');
    if (!code_language) {
      return true;
    }

    var lang_name = code_language.replace("line-numbers", "").trim().replace("language-", "").trim();

    $(this).siblings(".code_lang").text(lang_name);
  });

  // 语言名存放在 <figure class="highlight python"> 上，优先使用它。
  $('figure.highlight').each(function () {
    var classes = ($(this).attr('class') || '').split(/\s+/);
    var lang = classes.filter(function (c) {
      return c && c !== 'highlight' && c.indexOf('language-') !== 0;
    })[0];
    if (lang) {
      $(this).find('.code_lang').text(lang);
    }
  });
});
