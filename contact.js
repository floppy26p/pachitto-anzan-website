/* 連絡先メールアドレスを静的HTMLに書かない（収集ボット対策）。
   クリックされた時にだけ mailto: リンクを組み立てて開く。 */
(function () {
    var USER = 'floppy26p';
    var DOMAIN = 'gmail.com';
    var SUBJECT = encodeURIComponent('[パチッと暗算！] お問い合わせ');

    function mailHref() {
        return 'mailto:' + USER + '@' + DOMAIN + '?subject=' + SUBJECT;
    }

    document.querySelectorAll('[data-email-link]').forEach(function (el) {
        el.addEventListener('click', function () {
            window.location.href = mailHref();
        });
    });
})();
