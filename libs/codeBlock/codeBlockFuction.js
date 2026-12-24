// 代码块功能依赖
// 只包裹代码本体，跳过行号栏(gutter)中的 <pre>，避免控件重复注入。

$(function () {
    $('pre').not('.gutter pre, td.gutter pre, .line-numbers-rows pre').wrap('<div class="code-area" style="position: relative"></div>');
});
